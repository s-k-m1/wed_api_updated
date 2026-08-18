const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./wedding-vendor.controller');
const validation = require('./wedding-vendor.validation');

module.exports = makeCrudRoutes(getModelConfig("WeddingVendor"), { controller, validators: validation });
