const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./report.controller');
const validation = require('./report.validation');

module.exports = makeCrudRoutes(getModelConfig("Report"), {
  controller,
  validators: validation,
  protectedRoutes: [
    {
      method: 'post',
      path: '/generate',
      roles: ['ADMIN', 'PLANNER'],
      validators: [validation.generate],
      handler: controller.generate,
    },
  ],
});
