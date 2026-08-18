const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./invitation-template.controller');
const validation = require('./invitation-template.validation');

module.exports = makeCrudRoutes(getModelConfig("InvitationTemplate"), { controller, validators: validation });
