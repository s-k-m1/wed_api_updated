const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const budgetService = require('./budget.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const config = getModelConfig("Budget");

const baseController = createController(config);

module.exports = {
  ...baseController,
  list: asyncHandler(async (req, res) => {
    const result = await budgetService.list(req.user, req.query);
    ApiResponse.success(res, result.items, 'Budget list fetched', 200, result.meta);
  }),
  create: asyncHandler(async (req, res) => {
    const item = await budgetService.create(req.user, req.body);
    ApiResponse.success(res, item, 'Budget created');
  }),
  update: asyncHandler(async (req, res) => {
    const item = await budgetService.update(req.user, req.params.id, req.body);
    ApiResponse.success(res, item, 'Budget updated');
  }),
};
