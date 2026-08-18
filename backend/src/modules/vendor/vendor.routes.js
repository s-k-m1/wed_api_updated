const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./vendor.controller');
const validation = require('./vendor.validation');

module.exports = makeCrudRoutes(getModelConfig("Vendor"), {
  controller,
  validators: validation,
  publicRoutes: [
    { method: 'get', path: '/public', validators: [validation.list], handler: controller.listPublic },
  ],
});
