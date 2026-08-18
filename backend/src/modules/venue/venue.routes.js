const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./venue.controller');
const validation = require('./venue.validation');

module.exports = makeCrudRoutes(getModelConfig("Venue"), {
  controller,
  validators: validation,
  publicRoutes: [
    { method: 'get', path: '/public', validators: [validation.list], handler: controller.listPublic },
    { method: 'get', path: '/available', validators: [], handler: controller.listAvailable },
  ],
});
