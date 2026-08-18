const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./seating-table.controller');
const validation = require('./seating-table.validation');

module.exports = makeCrudRoutes(getModelConfig("SeatingTable"), { controller, validators: validation });
