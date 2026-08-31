const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const express = require('express');
const controller = require('./booking-request.controller');
const validation = require('./booking-request.validation');
const bookingKhaltiService = require('./booking-khalti.service');
const ApiResponse = require('../../utils/ApiResponse');

const router = makeCrudRoutes(getModelConfig("BookingRequest"), {
  controller,
  validators: validation,
  publicRoutes: [
    { method: 'post', path: '/public', auth: 'optional', validators: [validation.create], handler: controller.create },
  ],
});

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

router.post('/booking-khalti/initiate', asyncHandler(async (req, res) => {
  const result = await bookingKhaltiService.initiateBookingDeposit(req.body);
  ApiResponse.success(res, result, 'Khalti booking deposit initiated', 201);
}));

router.post('/booking-khalti/verify', asyncHandler(async (req, res) => {
  const { pidx, bookingRequestId } = req.body;
  const result = await bookingKhaltiService.verifyBookingDeposit(bookingRequestId, pidx);
  ApiResponse.success(res, result, 'Booking deposit verified');
}));

router.get('/booking-khalti/verify', asyncHandler(async (req, res) => {
  const { pidx, bookingRequestId } = req.query;
  const result = await bookingKhaltiService.verifyBookingDeposit(bookingRequestId, pidx);
  res.json({ success: true, data: result });
}));

router.get('/booking-khalti/status', asyncHandler(async (req, res) => {
  const { bookingRequestId } = req.query;
  const prisma = require('../../config/prisma');
  const booking = await prisma.bookingRequest.findUnique({
    where: { id: bookingRequestId },
    select: { id: true, status: true, paymentStatus: true, paymentMethod: true, depositAmount: true, paymentNumber: true, pidx: true, clientName: true, email: true },
  });
  if (!booking) throw new (require('../../utils/ApiError'))(404, 'Booking request not found');
  res.json({ success: true, data: booking });
}));

module.exports = router;
