const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');
const service = require('./crud.service');

function createController(config) {
  return {
    list: asyncHandler(async (req, res) => {
      const result = await service.list(config, req.user, req.query);
      return ApiResponse.success(res, result.items, `${config.title} list fetched`, 200, result.meta);
    }),
    getById: asyncHandler(async (req, res) => {
      const item = await service.getById(config, req.user, req.params.id);
      return ApiResponse.success(res, item, `${config.title} fetched`);
    }),
    create: asyncHandler(async (req, res) => {
      const item = await service.create(config, req.user, req.body);
      return ApiResponse.success(res, item, `${config.title} created`, 201);
    }),
    update: asyncHandler(async (req, res) => {
      const item = await service.update(config, req.user, req.params.id, req.body);
      return ApiResponse.success(res, item, `${config.title} updated`);
    }),
    remove: asyncHandler(async (req, res) => {
      const item = await service.remove(config, req.user, req.params.id);
      return ApiResponse.success(res, item, `${config.title} deleted`);
    }),
  };
}

module.exports = createController;
