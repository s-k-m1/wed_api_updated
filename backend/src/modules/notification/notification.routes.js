const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./notification.controller');
const validation = require('./notification.validation');
const extraRoutes = require('./notification.extra.routes');

module.exports = makeCrudRoutes(getModelConfig("Notification"), {
  controller,
  validators: validation,
  protectedRoutes: [
    { use: extraRoutes },
    { method: 'get', path: '/unread-count', skipValidate: true, handler: controller.unreadCount },
    {
      method: 'post',
      path: '/broadcast',
      roles: ['ADMIN', 'PLANNER'],
      validators: [validation.broadcast],
      handler: controller.broadcast,
    },
  ],
});
