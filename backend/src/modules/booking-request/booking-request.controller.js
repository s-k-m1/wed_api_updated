const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const bookingRequestService = require('./booking-request.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const config = getModelConfig("BookingRequest");

const baseController = createController(config);

module.exports = {
  ...baseController,
  list: asyncHandler(async (req, res) => {
    const result = await bookingRequestService.list(req.user, req.query);
    ApiResponse.success(res, result.items, 'Booking request list fetched', 200, result.meta);
  }),
  create: asyncHandler(async (req, res) => {
    const item = await bookingRequestService.create(req.user, req.body);
    ApiResponse.success(res, item, 'Booking request submitted');
  }),
  update: asyncHandler(async (req, res) => {
    const item = await bookingRequestService.update(req.user, req.params.id, req.body);
    ApiResponse.success(res, item, 'Booking request updated');
  }),
};
