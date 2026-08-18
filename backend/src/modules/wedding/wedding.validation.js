const { getModelConfig } = require('../../data/modelConfigs');
const {
  validateId,
  createValidator,
  updateValidator,
  listValidator
} = require('../common/validator.factory');
const { body } = require('express-validator');

const config = getModelConfig("Wedding");

module.exports = {
  validateId: validateId(),

  create: createValidator(config),

  update: updateValidator(config),

  list: listValidator(config),

  // ADD THIS (IMPORTANT FOR ASSIGN PLANNER)
  assignPlanner: [
    body('plannerId')
      .notEmpty()
      .withMessage('plannerId is required')
      .isUUID()
      .withMessage('Invalid plannerId format')
  ],

  choosePlanner: [
    body('plannerId')
      .notEmpty()
      .withMessage('plannerId is required')
      .isUUID()
      .withMessage('Invalid plannerId format')
  ]
};