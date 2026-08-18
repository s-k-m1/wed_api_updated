const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./expense.controller');
const validation = require('./expense.validation');

module.exports = makeCrudRoutes(getModelConfig("Expense"), { controller, validators: validation });
