const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./notice.controller');
const validation = require('./notice.validation');

module.exports = makeCrudRoutes(getModelConfig("Notice"), { controller, validators: validation });
