const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./rsvp.controller');
const validation = require('./rsvp.validation');

module.exports = makeCrudRoutes(getModelConfig("RSVP"), { controller, validators: validation });
