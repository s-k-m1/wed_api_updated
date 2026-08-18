const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');
const { notify } = require('../../utils/notify');
const { isPastDate, isValidDate, kathmanduNow, endOfDayKathmandu } = require('../../utils/dates');

const config = getModelConfig("Task");

function validateDates(data) {
  if (data.dueDate !== undefined && !isValidDate(data.dueDate)) {
    throw new ApiError(400, 'dueDate must be a valid date');
  }
  if (data.reminderDate !== undefined && !isValidDate(data.reminderDate)) {
    throw new ApiError(400, 'reminderDate must be a valid date');
  }
}

function isOverdue(task) {
  if (!task.dueDate || task.status === 'COMPLETED') return false;
  return endOfDayKathmandu(task.dueDate) < kathmanduNow();
}

function enrich(items) {
  const list = Array.isArray(items) ? items : [items];
  return list.map(t => ({ ...t, isOverdue: isOverdue(t) }));
}

async function syncCalendarEvent(task, user) {
  if (!task.dueDate) return;
  const existing = await prisma.calendarEvent.findFirst({
    where: { weddingId: task.weddingId, eventType: 'TASK', description: task.id },
  });
  const data = {
    title: task.taskName,
    eventType: 'TASK',
    startDateTime: task.dueDate,
    description: task.id,
  };
  if (existing) {
    await prisma.calendarEvent.update({ where: { id: existing.id }, data });
  } else {
    await prisma.calendarEvent.create({ data: { ...data, weddingId: task.weddingId, createdById: user?.id } });
  }
}

module.exports = {
  list: async (user, query) => {
    const result = await crud.list(config, user, query);
    result.items = enrich(result.items);
    return result;
  },
  getById: async (user, id) => {
    const task = await crud.getById(config, user, id);
    return enrich(task)[0];
  },
  create: async (user, data) => {
    validateDates(data);
    await crud.assertWeddingAccess(user, data.weddingId);
    const task = await crud.create(config, user, {
      ...data,
      priority: data.priority || 'MEDIUM',
      status: data.status || 'PENDING',
      isReminderSent: data.isReminderSent ?? false,
    });
    await syncCalendarEvent(task, user);
    if (task.assignedToId && task.assignedToId !== user?.id) {
      await notify({
        recipientId: task.assignedToId,
        senderId: user?.id,
        type: 'TASK',
        title: 'New task assigned',
        message: `You have been assigned the task "${task.taskName}"${task.dueDate ? ` due ${task.dueDate.toISOString().slice(0, 10)}` : ''}.`,
        priority: task.priority === 'HIGH' ? 'HIGH' : 'NORMAL',
      });
    }
    await logAudit({
      actorId: user?.id,
      action: 'TASK_CREATED',
      entity: 'Task',
      entityId: task.id,
      description: `Task "${task.taskName}" created`,
      newValue: { taskName: task.taskName, priority: task.priority, status: task.status, dueDate: task.dueDate },
    });
    return task;
  },
  update: async (user, id, data) => {
    const existing = await crud.getById(config, user, id);
    validateDates(data);
    const updated = await crud.update(config, user, id, data);
    await syncCalendarEvent(updated, user);

    if (data.status === 'COMPLETED' && existing.status !== 'COMPLETED') {
      await logAudit({
        actorId: user?.id,
        action: 'TASK_COMPLETED',
        entity: 'Task',
        entityId: id,
        description: `Task "${updated.taskName}" completed`,
        prevValue: existing.status,
        newValue: 'COMPLETED',
      });
      const wedding = await prisma.wedding.findUnique({
        where: { id: updated.weddingId },
        select: { clientId: true },
      });
      if (wedding?.clientId && wedding.clientId !== user?.id) {
        await notify({
          recipientId: wedding.clientId,
          senderId: user?.id,
          type: 'TASK',
          title: 'Task completed',
          message: `Task "${updated.taskName}" has been completed.`,
        });
      }
    } else {
      await logAudit({
        actorId: user?.id,
        action: 'TASK_UPDATED',
        entity: 'Task',
        entityId: id,
        description: `Task "${updated.taskName}" updated`,
        prevValue: { status: existing.status, priority: existing.priority },
        newValue: { status: updated.status, priority: updated.priority },
      });
    }
    return updated;
  },
  remove: async (user, id) => {
    const existing = await crud.getById(config, user, id);
    const result = await crud.remove(config, user, id);
    await prisma.calendarEvent.deleteMany({ where: { eventType: 'TASK', description: id } });
    return result;
  },
};
