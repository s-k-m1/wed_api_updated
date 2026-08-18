const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./seating-assignment.controller');
const validation = require('./seating-assignment.validation');

module.exports = makeCrudRoutes(getModelConfig("SeatingAssignment"), { controller, validators: validation });
