const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./payment.controller');
const validation = require('./payment.validation');
const khaltiRoutes = require('./khalti.routes');

const router = makeCrudRoutes(getModelConfig("Payment"), {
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

router.use(khaltiRoutes);

module.exports = router;
