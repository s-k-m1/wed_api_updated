const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./budget.controller');
const validation = require('./budget.validation');

module.exports = makeCrudRoutes(getModelConfig("Budget"), { controller, validators: validation });
