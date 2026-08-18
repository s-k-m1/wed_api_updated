const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./payment.controller');
const validation = require('./payment.validation');

module.exports = makeCrudRoutes(getModelConfig("Payment"), {
  controller,
  validators: validation,
  protectedRoutes: [
    {
      method: 'post',
      path: '/:id/dummy-pay',
      roles: ['ADMIN', 'PLANNER', 'CLIENT'],
      validators: [validation.validateId],
      handler: controller.payDummy,
    },
  ],
});
