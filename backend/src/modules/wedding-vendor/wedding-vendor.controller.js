const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');

const config = getModelConfig("WeddingVendor");
module.exports = createController(config);
