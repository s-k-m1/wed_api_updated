const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');

const config = getModelConfig("Notification");

module.exports = {
  list: (user, query) => crud.list(config, user, query),
  getById: async (user, id) => {
    const item = await crud.getById(config, user, id);
    if (user.role !== 'ADMIN' && item.recipientId !== user.id) {
      throw new ApiError(403, 'You can only view your own notifications');
    }
    return item;
  },
  create: (user, data) => crud.create(config, user, data),
  update: async (user, id, data) => {
    const existing = await crud.getById(config, user, id);
    if (user.role !== 'ADMIN' && existing.recipientId !== user.id) {
      throw new ApiError(403, 'You can only update your own notifications');
    }
    return crud.update(config, user, id, data);
  },
  remove: async (user, id) => {
    const existing = await crud.getById(config, user, id);
    if (user.role !== 'ADMIN' && existing.recipientId !== user.id) {
      throw new ApiError(403, 'You can only delete your own notifications');
    }
    return crud.remove(config, user, id);
  },
  markAsRead: async (user, id) => {
    const existing = await prisma.notification.findUnique({ where: { id } });
    if (!existing) throw new ApiError(404, 'Notification not found');
    if (user.role !== 'ADMIN' && existing.recipientId !== user.id) {
      throw new ApiError(403, 'You can only mark your own notifications as read');
    }
    return prisma.notification.update({ where: { id }, data: { isRead: true, readAt: new Date() } });
  },
  markAllAsRead: async (user) => {
    const result = await prisma.notification.updateMany({
      where: { recipientId: user.id, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    return { updated: result.count };
  },
  unreadCount: async (user) => {
    const count = await prisma.notification.count({
      where: { recipientId: user.id, isRead: false },
    });
    return { count };
  },
  broadcast: async (senderId, { target, recipientId, title, message, type, priority }) => {
    let recipients = [];
    if (recipientId) {
      const user = await prisma.user.findUnique({ where: { id: recipientId }, select: { id: true, role: true } });
      if (!user) throw new ApiError(404, 'Recipient not found');
      recipients = [user];
    } else {
      const where = target && target !== 'ALL' ? { role: target } : {};
      recipients = await prisma.user.findMany({ where, select: { id: true, role: true } });
    }
    if (recipients.length === 0) throw new ApiError(400, 'No recipients found for the selected target');
    const data = recipients.map((r) => ({
      recipientId: r.id,
      senderId,
      title,
      message,
      type: type || 'SYSTEM',
      priority: priority || 'MEDIUM',
    }));
    await prisma.notification.createMany({ data });
    return { count: recipients.length };
  },
};
