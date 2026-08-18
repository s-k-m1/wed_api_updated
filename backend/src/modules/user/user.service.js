const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');
const bcrypt = require('bcrypt');

const config = getModelConfig("User");

const PUBLIC_FIELDS = {
  id: true,
  fullName: true,
  email: true,
  phone: true,
  profilePhoto: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
};

function sanitize(user) {
  const { password, ...safe } = user;
  return safe;
}

async function assertNotSelf(user, id) {
  if (user.id === id) {
    throw new ApiError(400, 'You cannot perform this action on your own account');
  }
}

module.exports = {
  list: async (user, query) => {
    const result = await crud.list(config, user, query);
    result.items = result.items.map(sanitize);
    return result;
  },
  getById: async (user, id) => {
    const u = await crud.getById(config, user, id);
    return sanitize(u);
  },
  create: async (user, data) => {
    if (data.role && !['ADMIN', 'PLANNER', 'CLIENT'].includes(data.role)) {
      throw new ApiError(400, 'Invalid role. Use ADMIN, PLANNER or CLIENT');
    }
    const created = await crud.create(config, user, { ...data, role: data.role || 'CLIENT' });
    await logAudit({
      actorId: user?.id,
      action: 'USER_CREATED',
      entity: 'User',
      entityId: created.id,
      description: `User account created for ${created.fullName} (${created.email}) as ${created.role}`,
      newValue: { fullName: created.fullName, email: created.email, role: created.role },
    });
    return sanitize(created);
  },
  update: async (user, id, data) => {
    const existing = await crud.getById(config, user, id);
    if (data.role && data.role !== existing.role) {
      await assertNotSelf(user, id);
      if (!['ADMIN', 'PLANNER', 'CLIENT'].includes(data.role)) {
        throw new ApiError(400, 'Invalid role. Use ADMIN, PLANNER or CLIENT');
      }
    }
    if (data.email && data.email !== existing.email) {
      await assertNotSelf(user, id);
      const conflict = await prisma.user.findUnique({ where: { email: data.email } });
      if (conflict && conflict.id !== id) {
        throw new ApiError(409, 'Email is already in use');
      }
    }
    const updated = await crud.update(config, user, id, data);
    await logAudit({
      actorId: user?.id,
      action: 'USER_UPDATED',
      entity: 'User',
      entityId: id,
      description: `User ${updated.fullName} updated`,
      prevValue: {
        fullName: existing.fullName,
        email: existing.email,
        role: existing.role,
        status: existing.status,
      },
      newValue: {
        fullName: updated.fullName,
        email: updated.email,
        role: updated.role,
        status: updated.status,
      },
    });
    return sanitize(updated);
  },
  remove: async (user, id) => {
    await assertNotSelf(user, id);
    const existing = await crud.getById(config, user, id);
    const result = await crud.remove(config, user, id);
    await logAudit({
      actorId: user?.id,
      action: 'USER_DELETED',
      entity: 'User',
      entityId: id,
      description: `User ${existing.fullName} (${existing.email}) deleted`,
    });
    return result;
  },

  profile: async (userId) => {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: PUBLIC_FIELDS,
    });
    if (!user) throw new ApiError(404, 'User not found');
    return user;
  },

  resetPassword: async (actor, userId, { newPassword }) => {
    if (!newPassword || String(newPassword).length < 6) {
      throw new ApiError(400, 'Password must be at least 6 characters long');
    }
    await assertNotSelf(actor, userId);
    const target = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, fullName: true } });
    if (!target) throw new ApiError(404, 'User not found');
    const hashed = await bcrypt.hash(String(newPassword), 10);
    await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
    await logAudit({
      actorId: actor.id,
      action: 'PASSWORD_RESET',
      entity: 'User',
      entityId: userId,
      description: `Password reset for ${target.fullName} by ${actor.fullName}`,
      prevValue: '***',
      newValue: '***',
    });
    return { message: `Password reset for ${target.fullName} completed` };
  },

  changeOwnPassword: async (userId, { currentPassword, newPassword }) => {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new ApiError(404, 'User not found');
    const valid = await bcrypt.compare(String(currentPassword || ''), user.password);
    if (!valid) throw new ApiError(400, 'Current password is incorrect');
    if (!newPassword || String(newPassword).length < 6) {
      throw new ApiError(400, 'Password must be at least 6 characters long');
    }
    const hashed = await bcrypt.hash(String(newPassword), 10);
    await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
    return { message: 'Password changed successfully' };
  },
};
