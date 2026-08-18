const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./wedding.controller');
const validation = require('./wedding.validation');

module.exports = makeCrudRoutes(getModelConfig("Wedding"), {
  controller,
  validators: validation,
  publicRoutes: [
    { method: 'get', path: '/public/completed', skipValidate: true, handler: controller.getCompletedWeddings },
  ],
  protectedRoutes: [
    {
      method: 'patch',
      path: '/:id/assign-planner',
      roles: ['ADMIN'],
      validators: [validation.assignPlanner],
      handler: controller.assignPlanner,
    },
    {
      method: 'patch',
      path: '/:id/choose-planner',
      roles: ['CLIENT'],
      validators: [validation.choosePlanner],
      handler: controller.choosePlanner,
    },
  ],
});
