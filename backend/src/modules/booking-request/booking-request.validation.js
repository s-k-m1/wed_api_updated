const { getModelConfig } = require('../../data/modelConfigs');
const { validateId, createValidator, updateValidator, listValidator } = require('../common/validator.factory');
const { body } = require('express-validator');

const config = getModelConfig("BookingRequest");
module.exports = {
  validateId: validateId(),
  create: [
    ...createValidator(config),
    body('email').isEmail().withMessage('A valid email address is required'),
    body('expectedGuest').isInt({ min: 1 }).withMessage('Expected guests must be at least 1'),
    body('budget').isFloat({ min: 0 }).withMessage('Budget must be a positive number'),
    body('weddingDate').isISO8601().withMessage('Wedding date must be a valid date'),
  ],
  update: updateValidator(config),
  list: listValidator(config),
};
