const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./user.controller');
const validation = require('./user.validation');

module.exports = makeCrudRoutes(getModelConfig("User"), {
  controller,
  validators: validation,
  protectedRoutes: [
    { method: 'get', path: '/me', skipValidate: true, handler: controller.me },
    { method: 'patch', path: '/me/change-password', validators: [validation.changeOwnPassword], handler: controller.changeOwnPassword },
    {
      method: 'patch',
      path: '/:id/reset-password',
      roles: ['ADMIN'],
      validators: [validation.validateId, validation.resetPassword],
      handler: controller.resetPassword,
    },
  ],
});
