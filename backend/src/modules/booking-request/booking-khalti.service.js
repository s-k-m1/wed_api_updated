const axios = require('axios');
const prisma = require('../../config/prisma');
const env = require('../../config/env');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');
const crypto = require('crypto');

const KHALTI_INITIATE_URL = env.khalti.initiateUrl || 'https://dev.khalti.com/api/v2/epayment/initiate/';
const KHALTI_LOOKUP_URL = env.khalti.verifyUrl || 'https://dev.khalti.com/api/v2/epayment/lookup/';

function getClientUrl() {
  return (env.clientUrl || 'http://localhost:5173').split(',')[0].trim();
}

function generateTransactionId() {
  return `BK-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
}

module.exports = {
  initiateBookingDeposit: async (bookingData) => {
    if (!env.khalti?.secretKey) throw new ApiError(500, 'Khalti is not configured');

    const { clientName, email, phone, weddingDate, expectedGuest, budget, preferredLocation, venueId, vendorIds, message, plannerId, depositAmount } = bookingData;
    if (!clientName || !email || !weddingDate || !depositAmount || Number(depositAmount) <= 0) {
      throw new ApiError(400, 'Missing required booking or deposit information');
    }

    const transactionId = generateTransactionId();

    const request = await prisma.bookingRequest.create({
      data: {
        clientName,
        email,
        phone: phone || null,
        weddingDate: new Date(weddingDate),
        expectedGuest: expectedGuest ? Number(expectedGuest) : null,
        budget: budget ? Number(budget) : null,
        preferredLocation: preferredLocation || null,
        message: message || null,
        venueId: venueId || null,
        vendorIds: vendorIds || null,
        plannerId: plannerId || null,
        paymentMethod: 'KHALTI',
        depositAmount: Number(depositAmount),
        paymentStatus: 'PROCESSING',
        paymentNumber: transactionId,
        status: 'PENDING',
      },
    });

    const clientUrl = getClientUrl();
    const payload = {
      return_url: `${clientUrl}/payments/success?bookingRequestId=${request.id}`,
      website_url: clientUrl,
      amount: Math.round(Number(depositAmount) * 100),
      purchase_order_id: transactionId,
      purchase_order_name: `Wedding deposit - ${clientName}`,
      customer_info: {
        name: clientName,
        email: email,
        phone: phone || '',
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
        await prisma.bookingRequest.update({
          where: { id: request.id },
          data: { paymentStatus: 'FAILED' },
        });
        throw new ApiError(500, 'Failed to initiate Khalti payment');
      }

      await prisma.bookingRequest.update({
        where: { id: request.id },
        data: { pidx },
      });

      await logAudit({
        actorId: request.clientId || null,
        action: 'BOOKING_KHALTI_INITIATED',
        entity: 'BookingRequest',
        entityId: request.id,
        description: `Khalti deposit of ${depositAmount} initiated for ${clientName}'s booking`,
        newValue: { depositAmount: Number(depositAmount), paymentUrl, pidx, transactionId },
      });

      return { paymentUrl, pidx, bookingRequestId: request.id, transactionId };
    } catch (error) {
      await prisma.bookingRequest.update({
        where: { id: request.id },
        data: { paymentStatus: 'FAILED' },
      });
      const data = error.response?.data || {};
      const errorMessage = data.detail || data.message || data.error || error.message || 'Khalti API error';
      throw new ApiError(500, `Failed to initiate Khalti payment: ${errorMessage}`);
    }
  },

  verifyBookingDeposit: async (bookingRequestId, pidx) => {
    if (!env.khalti?.secretKey) throw new ApiError(500, 'Khalti is not configured');
    if (!pidx) throw new ApiError(400, 'Payment ID (pidx) is required');

    const request = bookingRequestId
      ? await prisma.bookingRequest.findUnique({ where: { id: bookingRequestId } })
      : await prisma.bookingRequest.findFirst({ where: { pidx } });

    if (!request) throw new ApiError(404, 'Booking request not found');
    if (request.paymentStatus === 'PAID') {
      return { verified: true, transactionId: request.paymentNumber, status: 'Completed' };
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
      const txId = data?.transaction_id || `${request.paymentNumber}-VERIFIED`;
      const status = data?.status;

      const newStatus = status === 'Completed' ? 'PAID' :
                        status === 'User canceled' ? 'CANCELLED' :
                        status === 'Expired' ? 'EXPIRED' :
                        status === 'Refunded' ? 'REFUNDED' :
                        status === 'Pending' ? 'PENDING' :
                        status === 'Initiated' ? 'PROCESSING' : 'PROCESSING';

      await prisma.bookingRequest.update({
        where: { id: request.id },
        data: {
          paymentStatus: newStatus,
          paymentNumber: txId,
        },
      });

      await logAudit({
        actorId: request.clientId || null,
        action: status === 'Completed' ? 'BOOKING_DEPOSIT_COMPLETED' : 'BOOKING_DEPOSIT_STATUS_CHANGED',
        entity: 'BookingRequest',
        entityId: request.id,
        description: `Booking deposit of ${Number(request.depositAmount)} ${status} via Khalti (${txId})`,
        prevValue: request.paymentStatus,
        newValue: { transactionId: txId, amount: Number(request.depositAmount), status: newStatus },
      });

      return { verified: status === 'Completed', transactionId: txId, status, bookingRequestId: request.id };
    } catch (error) {
      if (error.message?.includes('not found') || error.statusCode === 404) {
        throw new ApiError(404, 'Payment not found or already completed');
      }
      const errorMessage = error.response?.data?.message || error.message || 'Khalti verification failed';
      throw new ApiError(500, `Khalti verification failed: ${errorMessage}`);
    }
  },
};
