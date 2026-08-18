const { getModelConfig } = require('../data/modelConfigs');

function getRoles(config, action) {
  if (!config) return [];
  const list = config.roles && config.roles[action];
  return Array.isArray(list) ? list : [];
}

function can(user, action, config) {
  if (!user || !config) return false;
  return getRoles(config, action).includes(user.role);
}

function fieldRoles(config, field, action) {
  if (!config || !config.fieldPermissions) return null;
  const rule = config.fieldPermissions[field];
  if (!rule) return null;
  const roles = rule[action];
  if (!roles) return null;
  return Array.isArray(roles) ? roles : null;
}

function canEditField(user, config, field, action) {
  if (!user) return true;
  if (user.role === 'ADMIN') return true;
  const roles = fieldRoles(config, field, action);
  if (!roles) return true;
  return roles.includes(user.role);
}

module.exports = { getRoles, can, canEditField, fieldRoles };
