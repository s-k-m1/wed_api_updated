const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');

const config = getModelConfig("Guest");
module.exports = createController(config);
