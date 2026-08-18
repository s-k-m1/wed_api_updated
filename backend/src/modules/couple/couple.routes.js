const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./couple.controller');
const validation = require('./couple.validation');

module.exports = makeCrudRoutes(getModelConfig("Couple"), { controller, validators: validation });
