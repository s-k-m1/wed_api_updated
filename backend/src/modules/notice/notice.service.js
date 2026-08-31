const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const crudService = require('../common/crud.service');
const { getModelConfig } = require('../../data/modelConfigs');

const config = getModelConfig("Notice");

async function sendNotifications(notice, user) {
  const targets = [];
  const isAdmin = user.role === 'ADMIN';

  if (notice.targetType === 'ALL' || notice.targetType === 'CLIENTS_ONLY') {
    const where = isAdmin
      ? { role: 'CLIENT' }
      : { role: 'CLIENT', plannerId: user.id };
    const clients = await prisma.user.findMany({ where, select: { id: true } });
    const msg = notice.clientMessage || notice.content;
    for (const c of clients) {
      targets.push({
        recipientId: c.id,
        senderId: user.id,
        noticeId: notice.id,
        type: 'SYSTEM',
        title: notice.title,
        message: msg,
        priority: notice.priority === 'HIGH' ? 'HIGH' : 'MEDIUM',
      });
    }
  }

  if ((notice.targetType === 'ALL' || notice.targetType === 'PLANNERS_ONLY') && isAdmin) {
    const planners = await prisma.user.findMany({ where: { role: 'PLANNER' }, select: { id: true } });
    const msg = notice.plannerMessage || notice.content;
    for (const p of planners) {
      if (!targets.some(t => t.recipientId === p.id)) {
        targets.push({
          recipientId: p.id,
          senderId: user.id,
          noticeId: notice.id,
          type: 'SYSTEM',
          title: notice.title,
          message: msg,
          priority: notice.priority === 'HIGH' ? 'HIGH' : 'MEDIUM',
        });
      }
    }
  }

  if (targets.length) {
    await prisma.notification.createMany({ data: targets });
  }
}

const originalCreate = crudService.create;
const originalUpdate = crudService.update;

async function create(config, user, body) {
  const data = { ...body };
  if (!data.content) data.content = data.clientMessage || data.plannerMessage || data.title;

  // PLANNER can only target their own clients
  if (user.role === 'PLANNER') {
    if (data.targetType !== 'CLIENTS_ONLY') data.targetType = 'CLIENTS_ONLY';
    data.plannerMessage = null;
    data.createdById = user.id;
  }

  const item = await originalCreate(config, user, data);
  await sendNotifications(item, user);
  return item;
}

async function update(config, user, id, body) {
  // PLANNER can only update notices they created
  if (user.role === 'PLANNER') {
    const existing = await crudService.getById(config, user, id);
    if (!existing || existing.createdById !== user.id) {
      throw new ApiError(403, 'You can only edit your own notices');
    }
    if (body.targetType && body.targetType !== 'CLIENTS_ONLY') body.targetType = 'CLIENTS_ONLY';
    if (body.plannerMessage) delete body.plannerMessage;
  }

  const item = await originalUpdate(config, user, id, body);
  if (body.title || body.clientMessage || body.plannerMessage || body.targetType || body.content) {
    await sendNotifications({ ...item, ...body }, user);
  }
  return item;
}

async function remove(config, user, id) {
  if (user.role === 'PLANNER') {
    const existing = await crudService.getById(config, user, id);
    if (!existing || existing.createdById !== user.id) {
      throw new ApiError(403, 'You can only delete your own notices');
    }
  }
  return crudService.remove(config, user, id);
}

module.exports = { ...crudService, create, update, remove };
