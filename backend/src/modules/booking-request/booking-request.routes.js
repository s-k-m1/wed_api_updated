const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./booking-request.controller');
const validation = require('./booking-request.validation');

module.exports = makeCrudRoutes(getModelConfig("BookingRequest"), {
  controller,
  validators: validation,
  publicRoutes: [
    { method: 'post', path: '/public', auth: 'optional', validators: [validation.create], handler: controller.create },
  ],
});
