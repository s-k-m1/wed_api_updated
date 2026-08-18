const { getModelConfig } = require('../../data/modelConfigs');
const { validateId, createValidator, updateValidator, listValidator } = require('../common/validator.factory');

const config = getModelConfig("InvitationTemplate");
module.exports = {
  validateId: validateId(),
  create: createValidator(config),
  update: updateValidator(config),
  list: listValidator(config),
};
