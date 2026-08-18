const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./guest.controller');
const validation = require('./guest.validation');

module.exports = makeCrudRoutes(getModelConfig("Guest"), { controller, validators: validation });
