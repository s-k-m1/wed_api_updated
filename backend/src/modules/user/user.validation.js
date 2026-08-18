const { getModelConfig } = require('../../data/modelConfigs');
const { validateId, createValidator, updateValidator, listValidator } = require('../common/validator.factory');
const { body } = require('express-validator');

const config = getModelConfig("User");
module.exports = {
  validateId: validateId(),
  create: createValidator(config),
  update: updateValidator(config),
  list: listValidator(config),
  resetPassword: [
    body('newPassword').isString().withMessage('newPassword is required').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  changeOwnPassword: [
    body('currentPassword').isString().withMessage('currentPassword is required'),
    body('newPassword').isString().withMessage('newPassword is required').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
};
