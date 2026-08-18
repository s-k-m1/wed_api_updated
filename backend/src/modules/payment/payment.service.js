const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');
const { notify } = require('../../utils/notify');
const crypto = require('crypto');

const config = getModelConfig("Payment");

function generateTransactionId() {
  return `TXN-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
}

function toNumber(value) {
  return value === null || value === undefined ? 0 : Number(value);
}

function validateAmount(amount) {
  if (amount === undefined || amount === null || amount === '') {
    throw new ApiError(400, 'Payment amount is required');
  }
  const n = Number(amount);
  if (Number.isNaN(n) || n <= 0) {
    throw new ApiError(400, 'Payment amount must be a positive number');
  }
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
  list: async (user, query) => {
    const result = await crud.list(config, user, query);
    result.items = await enrich(result.items);
    return result;
  },
  getById: async (user, id) => {
    const payment = await crud.getById(config, user, id);
    const [enriched] = await enrich([payment]);
    return enriched;
  },
  create: async (user, data) => {
    validateAmount(data.amount);
    await crud.assertWeddingAccess(user, data.weddingId);
    if (data.vendorId) {
      const vendor = await prisma.vendor.findUnique({ where: { id: data.vendorId }, select: { approvalStatus: true } });
      if (!vendor) throw new ApiError(400, 'Selected vendor does not exist');
      if (vendor.approvalStatus !== 'APPROVED') {
        throw new ApiError(400, 'Only approved vendors can receive payments');
      }
    }
    const payment = await crud.create(config, user, {
      ...data,
      paymentMethod: data.paymentMethod || 'CARD',
      paymentType: data.paymentType || 'TEST_GATEWAY',
      paymentStatus: data.paymentStatus || 'PENDING',
    });
    await logAudit({
      actorId: user?.id,
      action: 'PAYMENT_CREATED',
      entity: 'Payment',
      entityId: payment.id,
      description: `Payment of ${toNumber(payment.amount)} created`,
      newValue: { amount: toNumber(payment.amount), weddingId: payment.weddingId },
    });
    await syncCalendarEvent(payment, user);
    return payment;
  },
  update: async (user, id, data) => {
    const existing = await crud.getById(config, user, id);
    if (data.amount !== undefined) validateAmount(data.amount);
    if (existing.paymentStatus === 'PAID' && data.paymentStatus && data.paymentStatus !== 'PAID') {
      throw new ApiError(400, 'A paid payment cannot be unmarked. Create a refund instead.');
    }
    const updated = await crud.update(config, user, id, data);
    await logAudit({
      actorId: user?.id,
      action: 'PAYMENT_UPDATED',
      entity: 'Payment',
      entityId: id,
      description: `Payment of ${toNumber(updated.amount)} updated`,
      prevValue: { amount: toNumber(existing.amount), status: existing.paymentStatus },
      newValue: { amount: toNumber(updated.amount), status: updated.paymentStatus },
    });
    return updated;
  },
  remove: (user, id) => crud.remove(config, user, id),

  /**
   * Dummy / test payment gateway.
   * Simulates a payment provider. Replace this function with a real
   * gateway integration (e.g. eSewa, Khalti, Stripe) without touching
   * the rest of the payment module.
   *
   * outcome: 'SUCCESS' | 'FAILED' | 'CANCELLED'
   */
  payDummy: async (user, id, { outcome = 'SUCCESS' }) => {
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: { wedding: { select: { id: true, title: true, clientId: true, plannerId: true } }, vendor: true },
    });
    if (!payment) throw new ApiError(404, 'Payment not found');
    await assertPaymentAccess(user, payment);

    if (!['SUCCESS', 'FAILED', 'CANCELLED'].includes(outcome)) {
      throw new ApiError(400, 'Invalid payment outcome. Use SUCCESS, FAILED or CANCELLED');
    }
    if (payment.paymentStatus === 'PAID') {
      throw new ApiError(409, 'This payment has already been completed');
    }
    if (payment.paymentStatus === 'CANCELLED' && outcome !== 'CANCELLED') {
      throw new ApiError(400, 'This payment was cancelled. Create a new payment to try again');
    }

    let updated;
    if (outcome === 'SUCCESS') {
      const transactionId = generateTransactionId();
      updated = await prisma.payment.update({
        where: { id },
        data: {
          paymentStatus: 'PAID',
          paidDate: new Date(),
          paidById: user.id,
          transactionId,
          paymentType: 'TEST_GATEWAY',
        },
      });
      await logAudit({
        actorId: user.id,
        action: 'PAYMENT_COMPLETED',
        entity: 'Payment',
        entityId: id,
        description: `Payment of ${toNumber(payment.amount)} completed via TEST_GATEWAY (${transactionId})`,
        prevValue: payment.paymentStatus,
        newValue: { transactionId, amount: toNumber(payment.amount), status: 'PAID' },
      });
      await updateWeddingVendor({ ...payment, paidById: user.id, amount: payment.amount });
      await notify({
        recipientId: payment.wedding.clientId,
        senderId: user.id,
        type: 'PAYMENT',
        title: 'Payment successful',
        message: `Payment of ${toNumber(payment.amount)} for "${payment.wedding.title}" completed. Transaction: ${transactionId}`,
        priority: 'HIGH',
      });
      if (payment.wedding.plannerId && payment.wedding.plannerId !== user.id) {
        await notify({
          recipientId: payment.wedding.plannerId,
          senderId: user.id,
          type: 'PAYMENT',
          title: 'Payment received',
          message: `Payment of ${toNumber(payment.amount)} received for "${payment.wedding.title}".`,
        });
      }
    } else if (outcome === 'FAILED') {
      updated = await prisma.payment.update({
        where: { id },
        data: { paymentStatus: 'FAILED', paymentType: 'TEST_GATEWAY' },
      });
      await logAudit({
        actorId: user.id,
        action: 'PAYMENT_FAILED',
        entity: 'Payment',
        entityId: id,
        description: `Payment of ${toNumber(payment.amount)} failed via TEST_GATEWAY`,
        prevValue: payment.paymentStatus,
        newValue: 'FAILED',
      });
      await notify({
        recipientId: payment.wedding.clientId,
        senderId: user.id,
        type: 'PAYMENT',
        title: 'Payment failed',
        message: `Payment of ${toNumber(payment.amount)} for "${payment.wedding.title}" failed. Please try again.`,
        priority: 'HIGH',
      });
    } else {
      updated = await prisma.payment.update({
        where: { id },
        data: { paymentStatus: 'CANCELLED', paymentType: 'TEST_GATEWAY' },
      });
      await logAudit({
        actorId: user.id,
        action: 'PAYMENT_CANCELLED',
        entity: 'Payment',
        entityId: id,
        description: `Payment of ${toNumber(payment.amount)} cancelled`,
        prevValue: payment.paymentStatus,
        newValue: 'CANCELLED',
      });
      await notify({
        recipientId: payment.wedding.clientId,
        senderId: user.id,
        type: 'PAYMENT',
        title: 'Payment cancelled',
        message: `Payment of ${toNumber(payment.amount)} for "${payment.wedding.title}" was cancelled.`,
      });
    }

    const [enriched] = await enrich([updated]);
    await syncCalendarEvent(enriched, user);
    return enriched;
  },
};
