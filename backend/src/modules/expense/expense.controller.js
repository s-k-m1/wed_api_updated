const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const expenseService = require('./expense.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const config = getModelConfig("Expense");

const baseController = createController(config);

module.exports = {
  ...baseController,
  list: asyncHandler(async (req, res) => {
    const result = await expenseService.list(req.user, req.query);
    ApiResponse.success(res, result.items, 'Expense list fetched', 200, result.meta);
  }),
  create: asyncHandler(async (req, res) => {
    const item = await expenseService.create(req.user, req.body);
    ApiResponse.success(res, item, 'Expense created');
  }),
  update: asyncHandler(async (req, res) => {
    const item = await expenseService.update(req.user, req.params.id, req.body);
    ApiResponse.success(res, item, 'Expense updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const item = await expenseService.remove(req.user, req.params.id);
    ApiResponse.success(res, item, 'Expense deleted');
  }),
};
