const axios = require('axios');
const { Prisma } = require('@prisma/client');
const prisma = require('../../config/prisma');
const env = require('../../config/env');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');
const { notify } = require('../../utils/notify');
const crypto = require('crypto');

const KHALTI_INITIATE_URL = env.khalti.initiateUrl || 'https://dev.khalti.com/api/v2/epayment/initiate/';
const KHALTI_LOOKUP_URL = env.khalti.verifyUrl || 'https://dev.khalti.com/api/v2/epayment/lookup/';

function getClientUrl() {
  const urls = env.clientUrl || 'http://localhost:5173';
  return urls.split(',')[0].trim();
}

function generateTransactionId() {
  return `KH-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
}

function toNumber(value) {
  return value === null || value === undefined ? 0 : Number(value);
}

async function assertPaymentAccess(user, payment) {
  if (!user) throw new ApiError(401, 'Authentication required');
  if (user.role === 'ADMIN') return;
  if (user.role === 'CLIENT') {
    if (payment.wedding.clientId !== user.id) {
      throw new ApiError(403, 'You can only pay for your own wedding');
    }
    return;
  }
  if (user.role === 'PLANNER') {
    const wedding = await prisma.wedding.findFirst({
      where: { id: payment.weddingId, OR: [{ plannerId: user.id }, { client: { plannerId: user.id } }] },
      select: { id: true },
    });
    if (!wedding) throw new ApiError(403, 'You can only manage payments of weddings assigned to you');
  }
}

async function updateWeddingVendor(payment) {
  if (!payment.vendorId) return;
  const wv = await prisma.weddingVendor.findFirst({
    where: { weddingId: payment.weddingId, vendorId: payment.vendorId },
  });
  if (!wv) return;
  const paid = toNumber(wv.advancePaid) + toNumber(payment.amount);
  const contract = toNumber(wv.contractPrice);
  const remaining = contract > 0 ? Math.max(0, contract - paid) : Math.max(0, toNumber(wv.remainingAmount) - toNumber(payment.amount));
  await prisma.weddingVendor.update({
    where: { id: wv.id },
    data: { advancePaid: paid, remainingAmount: remaining },
  });
}

async function syncCalendarEvent(payment, user) {
  const existing = await prisma.calendarEvent.findFirst({
    where: { weddingId: payment.weddingId, eventType: 'PAYMENT', description: payment.id },
  });
  const data = {
    title: `${payment.paymentStatus === 'PAID' ? 'Paid' : 'Payment'} - ${payment.notes || 'Vendor payment'}`,
    eventType: 'PAYMENT',
    startDateTime: payment.paidDate || payment.paymentDate || new Date(),
    description: payment.id,
  };
  if (existing) {
    await prisma.calendarEvent.update({ where: { id: existing.id }, data });
  } else {
    await prisma.calendarEvent.create({
      data: { ...data, weddingId: payment.weddingId, createdById: user?.id || payment.paidById },
    });
  }
}

async function enrich(items) {
  const list = Array.isArray(items) ? items : [items];
  const ids = list.map(p => p.id);
  const payments = await prisma.payment.findMany({
    where: { id: { in: ids } },
    include: {
      wedding: { select: { id: true, title: true, clientId: true, plannerId: true } },
      vendor: { select: { id: true, vendorName: true, category: true } },
      payer: { select: { id: true, fullName: true, email: true } },
    },
  });
  const map = Object.fromEntries(payments.map(p => [p.id, p]));
  return list.map(p => {
    const full = map[p.id] || {};
    return {
      ...p,
      wedding: full.wedding ? { id: full.wedding.id, title: full.wedding.title } : null,
      vendor: full.vendor || null,
      payer: full.payer || null,
      vendorName: full.vendor?.vendorName || null,
      weddingTitle: full.wedding?.title || null,
      amountNumber: toNumber(p.amount),
    };
  });
}

module.exports = {
  /**
   * Initiate a Khalti payment.
   * Returns the payment URL and pidx for redirecting the user to Khalti.
   */
  initiateKhalti: async (user, { weddingId, amount, vendorId, returnUrl, notes }) => {
    if (!env.khalti?.secretKey) {
      throw new ApiError(500, 'Khalti is not configured');
    }
    if (!weddingId || !amount || amount <= 0) {
      throw new ApiError(400, 'Wedding ID and amount are required');
    }

    const wedding = await prisma.wedding.findUnique({
      where: { id: weddingId },
      select: { id: true, title: true, clientId: true, plannerId: true },
    });
    if (!wedding) throw new ApiError(404, 'Wedding not found');

    await assertPaymentAccess(user, { wedding, weddingId });

    const paymentId = crypto.randomUUID ? crypto.randomUUID() : `PAY-${Date.now()}`;
    const transactionId = generateTransactionId();

    const payment = await prisma.payment.create({
      data: {
        id: paymentId,
        weddingId,
        vendorId: vendorId || null,
        amount: new Prisma.Decimal(amount),
        paymentMethod: 'KHALTI',
        paymentStatus: 'PROCESSING',
        paymentType: 'KHALTI',
        transactionId,
        paymentDate: new Date(),
        notes: notes || `Khalti payment for "${wedding.title}"`,
        paidById: user.id,
      },
    });

    const clientUrl = getClientUrl();
    const payload = {
      return_url: returnUrl || `${clientUrl}/payments/success`,
      website_url: clientUrl,
      amount: Math.round(amount * 100),
      purchase_order_id: transactionId,
      purchase_order_name: `Payment - ${wedding.title}`,
      customer_info: {
        name: user.fullName,
        email: user.email,
        phone: user.phone,
      },
    };

    try {
      const response = await axios.post(KHALTI_INITIATE_URL, payload, {
        headers: {
          Authorization: `Key ${env.khalti.secretKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      });

      const paymentUrl = response.data?.payment_url;
      const pidx = response.data?.pidx;

      if (!paymentUrl || !pidx) {
        await prisma.payment.update({
          where: { id: paymentId },
          data: { paymentStatus: 'FAILED' },
        });
        throw new ApiError(500, 'Failed to initiate Khalti payment');
      }

      await prisma.payment.update({
        where: { id: paymentId },
        data: { pidx },
      });

      await logAudit({
        actorId: user.id,
        action: 'KHALTI_PAYMENT_INITIATED',
        entity: 'Payment',
        entityId: paymentId,
        description: `Khalti payment of ${amount} initiated for "${wedding.title}"`,
        newValue: { amount, paymentUrl, pidx, transactionId },
      });

      const [enriched] = await enrich([payment]);

      return {
        payment: enriched,
        paymentUrl,
        pidx,
        transactionId,
      };
      } catch (error) {
        await prisma.payment.update({
          where: { id: paymentId },
          data: { paymentStatus: 'FAILED' },
        });
        const data = error.response?.data || {};
        const errorMessage = data.detail || data.message || data.error || error.message || 'Khalti API error';
        throw new ApiError(500, `Failed to initiate Khalti payment: ${errorMessage}`);
      }
  },

  /**
   * Verify a Khalti payment using the lookup API.
   * Called after the callback redirect from Khalti.
   */
  verifyKhalti: async (pidx) => {
    if (!env.khalti?.secretKey) {
      throw new ApiError(500, 'Khalti is not configured');
    }
    if (!pidx) {
      throw new ApiError(400, 'Payment ID (pidx) is required');
    }

    try {
      const response = await axios.post(KHALTI_LOOKUP_URL, { pidx }, {
        headers: {
          Authorization: `Key ${env.khalti.secretKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      });

      const data = response.data;
      let txId = data?.transaction_id;
      const totalAmount = data?.total_amount;
      const status = data?.status;

      const payment = await prisma.payment.findFirst({
        where: { pidx, paymentStatus: { in: ['PENDING', 'PROCESSING'] } },
        include: {
          wedding: { select: { id: true, title: true, clientId: true, plannerId: true } },
          vendor: true,
        },
      });

      if (!payment) {
        throw new ApiError(404, 'Payment not found or already completed');
      }

      if (!txId) {
        txId = `${payment.transactionId}-VERIFIED`;
      }

      const newStatus = status === 'Completed' ? 'PAID' :
                        status === 'User canceled' ? 'CANCELLED' :
                        status === 'Expired' ? 'EXPIRED' :
                        status === 'Refunded' ? 'REFUNDED' :
                        status === 'Pending' ? 'PENDING' :
                        status === 'Initiated' ? 'PROCESSING' : 'PROCESSING';

       const updated = await prisma.payment.update({
         where: { id: payment.id },
         data: {
           paymentStatus: newStatus,
           paidDate: status === 'Completed' ? new Date() : payment.paidDate,
           paymentType: 'KHALTI',
           transactionId: txId,
         },
       });

      await logAudit({
        actorId: payment.paidById,
        action: status === 'Completed' ? 'PAYMENT_COMPLETED' : 'PAYMENT_STATUS_CHANGED',
        entity: 'Payment',
        entityId: payment.id,
         description: `Payment of ${toNumber(payment.amount)} ${status} via KHALTI (${txId})`,
         prevValue: payment.paymentStatus,
         newValue: { transactionId: txId, amount: toNumber(payment.amount), status: newStatus, gateway: 'KHALTI' },
       });

      if (status === 'Completed') {
        await updateWeddingVendor({ ...payment, amount: toNumber(payment.amount) });

        await notify({
          recipientId: payment.wedding.clientId,
          senderId: payment.paidById,
          type: 'PAYMENT',
          title: 'Payment successful via Khalti',
           message: `Payment of ${toNumber(payment.amount)} for "${payment.wedding.title}" completed via Khalti. Transaction: ${txId}`,
          priority: 'HIGH',
        });

        if (payment.wedding.plannerId && payment.wedding.plannerId !== payment.paidById) {
          await notify({
            recipientId: payment.wedding.plannerId,
            senderId: payment.paidById,
            type: 'PAYMENT',
            title: 'Payment received',
            message: `Payment of ${toNumber(payment.amount)} received for "${payment.wedding.title}" via Khalti.`,
          });
        }

        await syncCalendarEvent(updated, { id: payment.paidById });
      }

      const [enriched] = await enrich([updated]);

       return {
         payment: enriched,
         verified: status === 'Completed',
         pidx,
         transactionId: txId,
         status,
       };
    } catch (error) {
      if (error.message?.includes('not found') || error.statusCode === 404) {
        throw new ApiError(404, 'Payment not found or already completed');
      }
      const errorMessage = error.response?.data?.message || error.message || 'Khalti verification failed';
      throw new ApiError(500, `Khalti verification failed: ${errorMessage}`);
    }
  },
};