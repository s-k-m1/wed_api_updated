const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');
const publicInfoService = require('./public-info.service');

module.exports = {
  services: asyncHandler(async (req, res) => {
    const data = await publicInfoService.services();
    ApiResponse.success(res, data, 'Services fetched');
  }),
  stats: asyncHandler(async (req, res) => {
    const data = await publicInfoService.stats();
    ApiResponse.success(res, data, 'Stats fetched');
  }),
  testimonials: asyncHandler(async (req, res) => {
    const data = await publicInfoService.testimonials(req.query);
    ApiResponse.success(res, data, 'Testimonials fetched');
  }),
  planners: asyncHandler(async (req, res) => {
    const data = await publicInfoService.planners();
    ApiResponse.success(res, data, 'Planners fetched');
  }),
};
