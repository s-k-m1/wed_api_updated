const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./task.controller');
const validation = require('./task.validation');

module.exports = makeCrudRoutes(getModelConfig("Task"), { controller, validators: validation });
