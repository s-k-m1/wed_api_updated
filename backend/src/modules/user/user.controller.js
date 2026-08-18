const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const userService = require('./user.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const config = getModelConfig("User");

const baseController = createController(config);

module.exports = {
  ...baseController,
  list: asyncHandler(async (req, res) => {
    const result = await userService.list(req.user, req.query);
    ApiResponse.success(res, result.items, 'User list fetched', 200, result.meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const user = await userService.getById(req.user, req.params.id);
    ApiResponse.success(res, user, 'User fetched');
  }),
  create: asyncHandler(async (req, res) => {
    const user = await userService.create(req.user, req.body);
    ApiResponse.success(res, user, 'User created');
  }),
  update: asyncHandler(async (req, res) => {
    const user = await userService.update(req.user, req.params.id, req.body);
    ApiResponse.success(res, user, 'User updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const user = await userService.remove(req.user, req.params.id);
    ApiResponse.success(res, user, 'User deleted');
  }),
  me: asyncHandler(async (req, res) => {
    const user = await userService.profile(req.user.id);
    ApiResponse.success(res, user, 'Profile fetched');
  }),
  resetPassword: asyncHandler(async (req, res) => {
    const result = await userService.resetPassword(req.user, req.params.id, req.body);
    ApiResponse.success(res, result, 'Password reset completed');
  }),
  changeOwnPassword: asyncHandler(async (req, res) => {
    const result = await userService.changeOwnPassword(req.user.id, req.body);
    ApiResponse.success(res, result, 'Password changed');
  }),
};
