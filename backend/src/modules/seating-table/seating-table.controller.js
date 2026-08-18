const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');
const seatingTableService = require('./seating-table.service');

module.exports = {
  list: asyncHandler(async (req, res) => {
    const result = await seatingTableService.list(req.user, req.query);
    ApiResponse.success(res, result.items, 'Seating Table list fetched', 200, result.meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const item = await seatingTableService.getById(req.user, req.params.id);
    ApiResponse.success(res, item, 'Seating Table fetched');
  }),
  create: asyncHandler(async (req, res) => {
    const item = await seatingTableService.create(req.user, req.body);
    ApiResponse.success(res, item, 'Seating Table created', 201);
  }),
  update: asyncHandler(async (req, res) => {
    const item = await seatingTableService.update(req.user, req.params.id, req.body);
    ApiResponse.success(res, item, 'Seating Table updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const item = await seatingTableService.remove(req.user, req.params.id);
    ApiResponse.success(res, item, 'Seating Table deleted');
  }),
};