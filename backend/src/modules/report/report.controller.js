const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const reportService = require('./report.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const config = getModelConfig("Report");

const baseController = createController(config);

module.exports = {
  ...baseController,
  generate: asyncHandler(async (req, res) => {
    const report = await reportService.generate(req.user, req.body);
    ApiResponse.success(res, report, 'Report generated');
  }),
};
