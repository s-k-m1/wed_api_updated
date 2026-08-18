const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./client-portal.controller');
const validation = require('./client-portal.validation');

module.exports = makeCrudRoutes(getModelConfig("ClientPortal"), {
  controller,
  validators: validation,
  protectedRoutes: [
    { method: 'get', path: '/my', roles: ['ADMIN', 'PLANNER', 'CLIENT'], skipValidate: true, handler: controller.getMyPortal },
    { method: 'post', path: '/pay-deposit', roles: ['CLIENT'], skipValidate: true, handler: controller.payDeposit },
  ],
});
