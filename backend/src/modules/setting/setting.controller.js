const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');
const service = require('./setting.service');

module.exports = {
  listPublic: asyncHandler(async (req, res) => {
    const settings = await service.list();
    ApiResponse.success(res, settings, 'Settings fetched');
  }),
  list: asyncHandler(async (req, res) => {
    const settings = await service.list();
    ApiResponse.success(res, settings, 'Settings fetched');
  }),
  getByKey: asyncHandler(async (req, res) => {
    const setting = await service.getByKey(req.params.key);
    ApiResponse.success(res, setting, 'Setting fetched');
  }),
  create: asyncHandler(async (req, res) => {
    const setting = await service.upsert(req.body);
    ApiResponse.success(res, setting, 'Setting created', 201);
  }),
  update: asyncHandler(async (req, res) => {
    const setting = await service.patch(req.params.key, req.body);
    ApiResponse.success(res, setting, 'Setting updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const result = await service.remove(req.params.key);
    ApiResponse.success(res, result, 'Setting deleted');
  }),
};
