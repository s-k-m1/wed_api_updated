const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./invitation.controller');
const validation = require('./invitation.validation');

module.exports = makeCrudRoutes(getModelConfig("Invitation"), { controller, validators: validation });
