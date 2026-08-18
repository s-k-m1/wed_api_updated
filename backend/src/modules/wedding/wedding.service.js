const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');
const { notify } = require('../../utils/notify');
const { isPastDate, isValidDate, startOfDayKathmandu, endOfDayKathmandu } = require('../../utils/dates');

const config = getModelConfig("Wedding");
const VENUE_DAILY_LIMIT = 5;

function validateWeddingDate(weddingDate, { allowPast = false } = {}) {
  if (weddingDate === undefined || weddingDate === null || weddingDate === '') {
    throw new ApiError(400, 'Wedding date is required');
  }
  if (!isValidDate(weddingDate)) {
    throw new ApiError(400, 'Wedding date must be a valid date');
  }
  if (!allowPast && isPastDate(weddingDate)) {
    throw new ApiError(400, 'Wedding date cannot be in the past');
  }
}

function validateBusinessFields(data) {
  if (data.expectedGuest !== undefined && data.expectedGuest !== null) {
    const n = Number(data.expectedGuest);
    if (Number.isNaN(n) || n < 1) throw new ApiError(400, 'Expected guest count must be at least 1');
  }
  if (data.progressPercentage !== undefined && data.progressPercentage !== null) {
    const n = Number(data.progressPercentage);
    if (Number.isNaN(n) || n < 0 || n > 100) throw new ApiError(400, 'Progress percentage must be between 0 and 100');
  }
}

async function checkVenueCapacity(venueId, weddingDate, excludeId) {
  if (!venueId || !weddingDate) return;
  const dayStart = startOfDayKathmandu(weddingDate);
  const dayEnd = endOfDayKathmandu(weddingDate);
  const where = { venueId, weddingDate: { gte: dayStart, lte: dayEnd } };
  if (excludeId) where.id = { not: excludeId };
  const count = await prisma.wedding.count({ where });
  if (count >= VENUE_DAILY_LIMIT) {
    throw new ApiError(400, `This venue already has ${VENUE_DAILY_LIMIT} weddings booked on this date`);
  }
}

async function validateVenueApproved(venueId) {
  if (!venueId) return;
  const venue = await prisma.venue.findUnique({ where: { id: venueId }, select: { approvalStatus: true } });
  if (!venue) throw new ApiError(400, 'Selected venue does not exist');
  if (venue.approvalStatus !== 'APPROVED') {
    throw new ApiError(400, 'Only approved venues can be selected for a wedding');
  }
}

module.exports = {
  list: async (user, query) => {
    const result = await crud.list(config, user, query);
    const ids = result.items.map(w => w.id);
    if (ids.length === 0) return result;
    const [guestCounts, budgetMap, couples] = await Promise.all([
      prisma.guest.groupBy({ by: ['weddingId'], where: { weddingId: { in: ids } }, _count: { id: true } }),
      prisma.budget.findMany({ where: { weddingId: { in: ids } }, select: { weddingId: true, totalBudget: true, spentAmount: true, remainingBudget: true } }),
      prisma.couple.findMany({ where: { weddingId: { in: ids } }, select: { weddingId: true, groomName: true, brideName: true } }),
    ]);
    const guestMap = Object.fromEntries(guestCounts.map(c => [c.weddingId, c._count.id]));
    const budgetMap2 = Object.fromEntries(budgetMap.map(b => [b.weddingId, b]));
    const coupleMap = Object.fromEntries(couples.map(c => [c.weddingId, c]));
    result.items = result.items.map(w => ({
      ...w,
      guestCount: guestMap[w.id] || 0,
      budget: budgetMap2[w.id] || null,
      couple: coupleMap[w.id] || null,
      groomName: coupleMap[w.id]?.groomName || null,
      brideName: coupleMap[w.id]?.brideName || null,
    }));
    return result;
  },
  getById: async (user, id) => {
    const wedding = await crud.getById(config, user, id);
    const [guestCount, budget, couple] = await Promise.all([
      prisma.guest.count({ where: { weddingId: id } }),
      prisma.budget.findUnique({ where: { weddingId: id } }),
      prisma.couple.findUnique({ where: { weddingId: id } }),
    ]);
    return { ...wedding, guestCount, budget, couple };
  },
  create: async (user, data) => {
    validateWeddingDate(data.weddingDate);
    validateBusinessFields(data);
    if (!data.clientId) {
      throw new ApiError(400, 'clientId is required to create a wedding');
    }
    await validateVenueApproved(data.venueId);
    await checkVenueCapacity(data.venueId, data.weddingDate);
    const result = await crud.create(config, user, data);
    if (result.weddingDate) {
      await prisma.calendarEvent.create({
        data: {
          weddingId: result.id,
          createdById: user?.id,
          title: result.title || 'Wedding',
          eventType: 'WEDDING',
          startDateTime: result.weddingDate,
        },
      });
    }
    await logAudit({
      actorId: user?.id,
      action: 'WEDDING_CREATED',
      entity: 'Wedding',
      entityId: result.id,
      description: `Wedding "${result.title}" created`,
      newValue: { title: result.title, weddingDate: result.weddingDate, status: result.status },
    });
    await notify({
      recipientId: result.clientId,
      senderId: user?.id,
      type: 'WEDDING',
      title: 'Your wedding was created',
      message: `Wedding "${result.title}" has been created for ${result.weddingDate ? new Date(result.weddingDate).toISOString().slice(0, 10) : 'TBD'}.`,
      priority: 'HIGH',
    });
    if (result.plannerId) {
      await notify({
        recipientId: result.plannerId,
        senderId: user?.id,
        type: 'WEDDING',
        title: 'New wedding assigned',
        message: `Wedding "${result.title}" has been assigned to you.`,
      });
    }
    return result;
  },
  update: async (user, id, data) => {
    const existing = await crud.getById(config, user, id);

    if (data.weddingDate !== undefined && new Date(data.weddingDate).getTime() !== new Date(existing.weddingDate).getTime()) {
      const allowPast = existing.status === 'COMPLETED' || existing.status === 'CANCELLED';
      validateWeddingDate(data.weddingDate, { allowPast });
      if (existing.status === 'COMPLETED' && isPastDate(data.weddingDate) && user?.role !== 'ADMIN') {
        throw new ApiError(400, 'Completed weddings cannot be moved to a past date');
      }
    }
    validateBusinessFields(data);
    if (data.venueId !== undefined || data.weddingDate !== undefined) {
      const venueId = data.venueId || existing.venueId;
      if (data.venueId) await validateVenueApproved(data.venueId);
      const weddingDate = data.weddingDate || existing.weddingDate;
      await checkVenueCapacity(venueId, weddingDate, id);
    }

    const result = await crud.update(config, user, id, data);
    if (result.weddingDate) {
      const calEvent = await prisma.calendarEvent.findFirst({
        where: { weddingId: id, eventType: 'WEDDING' },
      });
      if (calEvent) {
        await prisma.calendarEvent.update({
          where: { id: calEvent.id },
          data: { startDateTime: result.weddingDate, title: result.title },
        });
      } else {
        await prisma.calendarEvent.create({
          data: {
            weddingId: id,
            createdById: user?.id,
            title: result.title || 'Wedding',
            eventType: 'WEDDING',
            startDateTime: result.weddingDate,
          },
        });
      }
    }

    const changed = {};
    for (const key of Object.keys(data)) {
      if (data[key] !== undefined && String(data[key]) !== String(existing[key])) {
        changed[key] = { prev: existing[key], next: data[key] };
      }
    }
    if (Object.keys(changed).length) {
      await logAudit({
        actorId: user?.id,
        action: 'WEDDING_UPDATED',
        entity: 'Wedding',
        entityId: id,
        description: `Wedding "${result.title}" updated`,
        prevValue: Object.fromEntries(Object.entries(changed).map(([k, v]) => [k, v.prev])),
        newValue: Object.fromEntries(Object.entries(changed).map(([k, v]) => [k, v.next])),
      });
      await notify({
        recipientId: result.clientId,
        senderId: user?.id,
        type: 'WEDDING',
        title: 'Wedding updated',
        message: `Wedding "${result.title}" was updated.`,
      });
    }
    return result;
  },
  remove: async (user, id) => {
    const existing = await crud.getById(config, user, id);
    const result = await crud.remove(config, user, id);
    await logAudit({
      actorId: user?.id,
      action: 'WEDDING_DELETED',
      entity: 'Wedding',
      entityId: id,
      description: `Wedding "${existing.title}" deleted`,
    });
    return result;
  },

  async assignPlanner(weddingId, plannerId, actorId) {
    return assignPlannerCore(weddingId, plannerId, actorId, false);
  },

  async choosePlanner(weddingId, plannerId, actorId) {
    return assignPlannerCore(weddingId, plannerId, actorId, true);
  },
};

async function assignPlannerCore(weddingId, plannerId, actorId, requireOwnership) {
  const wedding = await prisma.wedding.findUnique({ where: { id: weddingId } });
  if (!wedding) throw new ApiError(404, 'Wedding not found');
  if (requireOwnership && wedding.clientId !== actorId) {
    throw new ApiError(403, 'You can only choose a planner for your own wedding');
  }
  const planner = await prisma.user.findUnique({ where: { id: plannerId } });
  if (!planner) throw new ApiError(404, 'Planner not found');
  if (planner.role !== 'PLANNER') throw new ApiError(400, 'User is not a planner');
  if (planner.status !== 'ACTIVE') throw new ApiError(400, 'Planner account is not active');

  const prevPlannerId = wedding.plannerId;
  const updated = await prisma.wedding.update({
    where: { id: weddingId },
    data: { plannerId },
  });

  await prisma.user.updateMany({
    where: { id: wedding.clientId },
    data: { plannerId },
  });

  await logAudit({
    actorId,
    action: 'PLANNER_ASSIGNED',
    entity: 'Wedding',
    entityId: weddingId,
    description: `${planner.fullName} assigned to wedding "${wedding.title}"`,
    prevValue: prevPlannerId || null,
    newValue: plannerId,
  });
  await notify({
    recipientId: plannerId,
    senderId: actorId,
    type: 'WEDDING',
    title: 'Wedding assigned to you',
    message: `You have been assigned to plan "${wedding.title}".`,
    priority: 'HIGH',
  });
  await notify({
    recipientId: wedding.clientId,
    senderId: actorId,
    type: 'WEDDING',
    title: 'Planner assigned',
    message: `${planner.fullName} is now planning your wedding "${wedding.title}".`,
  });
  return updated;
}
