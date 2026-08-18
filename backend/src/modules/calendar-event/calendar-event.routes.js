const { getModelConfig } = require('../../data/modelConfigs');
const { makeCrudRoutes } = require('../common/routes.factory');
const controller = require('./calendar-event.controller');
const validation = require('./calendar-event.validation');

module.exports = makeCrudRoutes(getModelConfig("CalendarEvent"), { controller, validators: validation });
