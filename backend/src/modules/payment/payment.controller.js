const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const paymentService = require('./payment.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const config = getModelConfig("Payment");

const baseController = createController(config);

module.exports = {
  ...baseController,
  payDummy: asyncHandler(async (req, res) => {
    const payment = await paymentService.payDummy(req.user, req.params.id, req.body || {});
    ApiResponse.success(res, payment, 'Dummy payment processed');
  }),
};
