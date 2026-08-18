const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const taskService = require('./task.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const config = getModelConfig("Task");

const baseController = createController(config);

module.exports = {
  ...baseController,
  list: asyncHandler(async (req, res) => {
    const result = await taskService.list(req.user, req.query);
    ApiResponse.success(res, result.items, 'Task list fetched', 200, result.meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const item = await taskService.getById(req.user, req.params.id);
    ApiResponse.success(res, item, 'Task fetched');
  }),
  create: asyncHandler(async (req, res) => {
    const item = await taskService.create(req.user, req.body);
    ApiResponse.success(res, item, 'Task created');
  }),
  update: asyncHandler(async (req, res) => {
    const item = await taskService.update(req.user, req.params.id, req.body);
    ApiResponse.success(res, item, 'Task updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const item = await taskService.remove(req.user, req.params.id);
    ApiResponse.success(res, item, 'Task deleted');
  }),
};
