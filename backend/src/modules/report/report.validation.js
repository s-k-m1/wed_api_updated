const { getModelConfig } = require('../../data/modelConfigs');
const { validateId, createValidator, updateValidator, listValidator } = require('../common/validator.factory');
const { body } = require('express-validator');

const config = getModelConfig("Report");
const REPORT_TYPES = ['WEDDING_SUMMARY', 'BUDGET_SUMMARY', 'GUEST_SUMMARY', 'RSVP_SUMMARY', 'VENDOR_SUMMARY', 'EXPENSE_SUMMARY'];

module.exports = {
  validateId: validateId(),
  create: createValidator(config),
  update: updateValidator(config),
  list: listValidator(config),
  generate: [
    body('weddingId').isString().notEmpty().withMessage('weddingId is required'),
    body('reportType').isString().notEmpty().withMessage('reportType is required').isIn(REPORT_TYPES).withMessage(`reportType must be one of: ${REPORT_TYPES.join(', ')}`),
    body('dateRangeStart').optional({ nullable: true }).isISO8601().withMessage('dateRangeStart must be an ISO-8601 datetime'),
    body('dateRangeEnd').optional({ nullable: true }).isISO8601().withMessage('dateRangeEnd must be an ISO-8601 datetime'),
  ],
};
