const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const venueService = require('./venue.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const config = getModelConfig("Venue");

const baseController = createController(config);

module.exports = {
  ...baseController,
  list: asyncHandler(async (req, res) => {
    const result = await venueService.list(req.user, req.query);
    ApiResponse.success(res, result.items, 'Venue list fetched', 200, result.meta);
  }),
  listPublic: asyncHandler(async (req, res) => {
    const result = await venueService.listPublic(req.query);
    ApiResponse.success(res, result.items, 'Venues fetched', 200, result.meta);
  }),
  listAvailable: asyncHandler(async (req, res) => {
    const result = await venueService.listAvailable(req.query.date);
    ApiResponse.success(res, result.items, 'Available venues fetched', 200, result.meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const item = await venueService.getById(req.user, req.params.id);
    ApiResponse.success(res, item, 'Venue fetched');
  }),
  create: asyncHandler(async (req, res) => {
    const item = await venueService.create(req.user, req.body);
    ApiResponse.success(res, item, 'Venue created');
  }),
  update: asyncHandler(async (req, res) => {
    const item = await venueService.update(req.user, req.params.id, req.body);
    ApiResponse.success(res, item, 'Venue updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const item = await venueService.remove(req.user, req.params.id);
    ApiResponse.success(res, item, 'Venue deleted');
  }),
};
