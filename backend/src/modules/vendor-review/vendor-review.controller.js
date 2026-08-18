const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const vendorReviewService = require('./vendor-review.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const config = getModelConfig("VendorReview");
const baseController = createController(config);

module.exports = {
  ...baseController,
  listPublic: asyncHandler(async (req, res) => {
    const data = await vendorReviewService.listPublic(req.query);
    ApiResponse.success(res, data, 'Reviews fetched');
  }),
};
