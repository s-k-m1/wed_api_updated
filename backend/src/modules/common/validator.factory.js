const { body, query, param } = require('express-validator');

const RESERVED_QUERY_KEYS = ['q', 'page', 'limit', 'sortBy', 'sortOrder'];

function fieldRule(field, location = body) {
  let chain = location(field.name);
  if (field.optional || field.default) chain = chain.optional({ nullable: true, checkFalsy: false });
  switch (field.type) {
    case 'String':
      chain = chain.isString().withMessage(`${field.name} must be a string`);
      break;
    case 'Int':
      chain = chain.isInt().withMessage(`${field.name} must be an integer`);
      break;
    case 'Float':
    case 'Decimal':
      chain = chain.isFloat().withMessage(`${field.name} must be a number`);
      break;
    case 'Boolean':
      chain = chain.isBoolean().withMessage(`${field.name} must be true or false`);
      break;
    case 'DateTime':
      chain = chain.isISO8601().withMessage(`${field.name} must be an ISO-8601 datetime`);
      break;
    default:
      if (field.isEnum) chain = chain.isIn(field.enumValues).withMessage(`${field.name} must be one of: ${field.enumValues.join(', ')}`);
      break;
  }
  return chain;
}

function validateId() {
  return [param('id').isString().notEmpty().withMessage('id is required')];
}

function createValidator(config) {
  return config.fields
    .filter((field) => config.editableFields.includes(field.name))
    .map((field) => fieldRule(field));
}

function updateValidator(config) {
  return config.fields
    .filter((field) => config.editableFields.includes(field.name))
    .map((field) => fieldRule({ ...field, optional: true }));
}

function listValidator(config) {
  return [
    query('q').optional().isString(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 1000 }),
    query('sortBy').optional().isIn(config.sortableFields.length ? config.sortableFields : ['createdAt']),
    query('sortOrder').optional().isIn(['asc', 'desc']),
    ...config.fields
      .filter((field) => !RESERVED_QUERY_KEYS.includes(field.name))
      .map((field) => query(field.name).optional().isString()),
  ];
}

module.exports = { validateId, createValidator, updateValidator, listValidator };
