const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');
const seatingAssignmentService = require('./seating-assignment.service');

module.exports = {
  list: asyncHandler(async (req, res) => {
    const result = await seatingAssignmentService.list(req.user, req.query);
    ApiResponse.success(res, result.items, 'Seating Assignment list fetched', 200, result.meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const item = await seatingAssignmentService.getById(req.user, req.params.id);
    ApiResponse.success(res, item, 'Seating Assignment fetched');
  }),
  create: asyncHandler(async (req, res) => {
    const item = await seatingAssignmentService.create(req.user, req.body);
    ApiResponse.success(res, item, 'Seating Assignment created', 201);
  }),
  update: asyncHandler(async (req, res) => {
    const item = await seatingAssignmentService.update(req.user, req.params.id, req.body);
    ApiResponse.success(res, item, 'Seating Assignment updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const item = await seatingAssignmentService.remove(req.user, req.params.id);
    ApiResponse.success(res, item, 'Seating Assignment deleted');
  }),
};