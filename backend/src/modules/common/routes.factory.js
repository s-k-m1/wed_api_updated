const express = require('express');
const validate = require('../../middleware/validate.middleware');
const { protect, optionalAuth } = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/rbac.middleware');
const { getRoles } = require('../../utils/permissions');

function mount(router, route, ctx) {
  if (route.use) {
    router.use(route.use);
    return;
  }

  const method = (route.method || 'get').toLowerCase();
  const middleware = [];

  if (route.auth === 'optional') middleware.push(optionalAuth);
  else if (route.auth === true || route.auth === undefined) middleware.push(protect);
  if (route.roles) middleware.push(authorize(...route.roles));
  if (route.validators) middleware.push(...route.validators);
  if (!route.skipValidate) middleware.push(validate);

  router[method](route.path, ...middleware, route.handler);
}

/**
 * Generates the standard 5 CRUD routes for a model config, deriving the
 * allowed roles for each action from `config.roles` (single source of truth).
 *
 * Custom routes are mounted BEFORE the generic `/` and `/:id` routes so that
 * single-segment paths like `/me`, `/public` or `/generate` are not swallowed.
 *
 * Route descriptor shape:
 * {
 *   method: 'get'|'post'|'patch'|'delete',
 *   path: '/...',
 *   handler: fn(req, res),
 *   roles: ['ADMIN'] | undefined (omit to skip authorize),
 *   auth: true (default) | false (public) | 'optional' (optionalAuth),
 *   validators: [...],       // optional express-validator chains
 *   skipValidate: bool,      // skip the validate middleware
 *   use: router              // alternative: mount a sub-router
 * }
 *
 * @param {object} config  model config from data/modelConfigs
 * @param {object} options
 * @param {object} options.controller     controller (from crud.controller.factory or custom)
 * @param {object} options.validators     generated validators (validateId/create/update/list)
 * @param {Array}  options.publicRoutes   route descriptors mounted without auth
 * @param {Array}  options.protectedRoutes route descriptors mounted behind auth
 */
function makeCrudRoutes(config, options = {}) {
  const { controller, validators, publicRoutes = [], protectedRoutes = [] } = options;
  const router = express.Router();

  (publicRoutes || []).forEach((route) => mount(router, { ...route, auth: route.auth === 'optional' ? 'optional' : false }, options));
  (protectedRoutes || []).forEach((route) => mount(router, route, options));

  router.get('/', protect, authorize(...getRoles(config, 'read')), validators.list, validate, controller.list);
  router.post('/', protect, authorize(...getRoles(config, 'create')), validators.create, validate, controller.create);
  router.get('/:id', protect, authorize(...getRoles(config, 'read')), validators.validateId, validate, controller.getById);
  router.patch('/:id', protect, authorize(...getRoles(config, 'update')), validators.validateId, validators.update, validate, controller.update);
  router.delete('/:id', protect, authorize(...getRoles(config, 'delete')), validators.validateId, validate, controller.remove);

  return router;
}

module.exports = { makeCrudRoutes };
