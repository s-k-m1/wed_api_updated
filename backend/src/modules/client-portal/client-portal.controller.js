const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');
const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const service = require('./client-portal.service');

const config = getModelConfig("ClientPortal");
const crudCtrl = createController(config);

const getMyPortal = asyncHandler(async (req, res) => {
  const data = await service.getMyPortal(req.user);
  return ApiResponse.success(res, data, 'Portal data fetched');
});

const payDeposit = asyncHandler(async (req, res) => {
  const payment = await service.payDeposit(req.user, req.body);
  return ApiResponse.success(res, payment, 'Deposit initiated');
});

module.exports = { ...crudCtrl, getMyPortal, payDeposit };
