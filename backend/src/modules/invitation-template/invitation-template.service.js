const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');

const config = getModelConfig("InvitationTemplate");
module.exports = {
  list: (user, query) => crud.list(config, user, query),
  getById: (user, id) => crud.getById(config, user, id),
  create: (user, data) => crud.create(config, user, data),
  update: (user, id, data) => crud.update(config, user, id, data),
  remove: (user, id) => crud.remove(config, user, id),
};
