const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const vendorService = require('./vendor.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const config = getModelConfig("Vendor");

const baseController = createController(config);

module.exports = {
  ...baseController,
  list: asyncHandler(async (req, res) => {
    const result = await vendorService.list(req.user, req.query);
    ApiResponse.success(res, result.items, 'Vendor list fetched', 200, result.meta);
  }),
  listPublic: asyncHandler(async (req, res) => {
    const result = await vendorService.listPublic(req.query);
    ApiResponse.success(res, result.items, 'Vendors fetched', 200, result.meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const item = await vendorService.getById(req.user, req.params.id);
    ApiResponse.success(res, item, 'Vendor fetched');
  }),
  create: asyncHandler(async (req, res) => {
    const item = await vendorService.create(req.user, req.body);
    ApiResponse.success(res, item, 'Vendor created');
  }),
  update: asyncHandler(async (req, res) => {
    const item = await vendorService.update(req.user, req.params.id, req.body);
    ApiResponse.success(res, item, 'Vendor updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const item = await vendorService.remove(req.user, req.params.id);
    ApiResponse.success(res, item, 'Vendor deleted');
  }),
};
