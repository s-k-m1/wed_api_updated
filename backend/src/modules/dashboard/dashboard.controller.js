const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');
const service = require('./dashboard.service');

exports.getDashboard = asyncHandler(async (req, res) => {
  const data = await service.getDashboard(req.user);
  ApiResponse.success(res, data, 'Dashboard statistics fetched');
});
