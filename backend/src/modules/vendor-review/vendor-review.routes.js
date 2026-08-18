const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./vendor-review.controller');
const validation = require('./vendor-review.validation');

module.exports = makeCrudRoutes(getModelConfig("VendorReview"), {
  controller,
  validators: validation,
  publicRoutes: [
    { method: 'get', path: '/public', skipValidate: true, handler: controller.listPublic },
  ],
});
