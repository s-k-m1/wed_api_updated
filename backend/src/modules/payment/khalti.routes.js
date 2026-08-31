const express = require('express');
const { protect } = require('../../middleware/auth.middleware');
const khaltiService = require('./khalti.service');
const ApiResponse = require('../../utils/ApiResponse');
const ApiError = require('../../utils/ApiError');
const prisma = require('../../config/prisma');
const router = express.Router();

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

router.post('/khalti/initiate', protect, asyncHandler(async (req, res) => {
  const { weddingId, amount, vendorId, returnUrl, notes } = req.body;
  const result = await khaltiService.initiateKhalti(req.user, { weddingId, amount, vendorId, returnUrl, notes });
  ApiResponse.success(res, result, 'Khalti payment initiated', 201);
}));

router.post('/khalti/verify', asyncHandler(async (req, res) => {
  const { pidx } = req.body;
  const result = await khaltiService.verifyKhalti(pidx);
  ApiResponse.success(res, result, 'Payment verified successfully');
}));

router.get('/khalti/callback', asyncHandler(async (req, res) => {
  const { pidx, status, transaction_id: transactionId, amount, total_amount: totalAmount, mobile, tidx, purchase_order_id: purchaseOrderId, purchase_order_name: purchaseOrderName } = req.query;

  if (!pidx) {
    return res.status(400).json({ success: false, message: 'Missing pidx in callback' });
  }

  try {
    const result = await khaltiService.verifyKhalti(pidx);
    const callbackUrl = `${req.protocol}://${req.get('host')}/payments/success?pidx=${pidx}&status=${result.status}&transaction_id=${result.transactionId}`;
    res.redirect(callbackUrl);
  } catch (err) {
    const errorUrl = `${req.protocol}://${req.get('host')}/payments/failed?pidx=${pidx}&error=${encodeURIComponent(err.message)}`;
    res.redirect(errorUrl);
  }
}));

router.get('/khalti/callback/web', asyncHandler(async (req, res) => {
  const { pidx, status, transaction_id: transactionId } = req.query;

  if (!pidx) {
    return res.status(400).json({ success: false, message: 'Missing pidx in callback' });
  }

  try {
    const result = await khaltiService.verifyKhalti(pidx);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
}));

router.get('/khalti/verify', asyncHandler(async (req, res) => {
  const { pidx } = req.query;
  try {
    const result = await khaltiService.verifyKhalti(pidx);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
}));

router.get('/khalti/status', protect, asyncHandler(async (req, res) => {
  const { pidx } = req.query;
  if (!pidx) throw new ApiError(400, 'pidx is required');
  const payment = await prisma.payment.findFirst({
    where: { pidx },
    include: {
      wedding: { select: { id: true, title: true } },
    },
  });
  if (!payment) throw new ApiError(404, 'Payment not found');
  res.json({ success: true, data: payment });
}));

module.exports = router;