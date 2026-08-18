const { getModelConfig } = require('../../data/modelConfigs');
const { body } = require('express-validator');
const { validateId, createValidator, updateValidator, listValidator } = require('../common/validator.factory');

const config = getModelConfig("Notification");
module.exports = {
  validateId: validateId(),
  create: createValidator(config),
  update: updateValidator(config),
  list: listValidator(config),
  broadcast: [
    body('title').isString().trim().notEmpty().withMessage('title is required'),
    body('message').isString().trim().notEmpty().withMessage('message is required'),
    body('target').optional().isIn(['ALL', 'ADMIN', 'PLANNER', 'CLIENT']).withMessage('target must be ALL, ADMIN, PLANNER or CLIENT'),
    body('recipientId').optional().isString().withMessage('recipientId must be a string'),
    body('type').optional().isIn(['WEDDING', 'PAYMENT', 'RSVP', 'TASK', 'VENDOR', 'INVITATION', 'SYSTEM']).withMessage('invalid type'),
    body('priority').optional().isIn(['HIGH', 'MEDIUM', 'LOW']).withMessage('invalid priority'),
  ],
};
