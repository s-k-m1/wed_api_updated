const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');
const { notify } = require('../../utils/notify');

const config = getModelConfig("Venue");

function enrich(items) {
  const list = Array.isArray(items) ? items : [items];
  return list.map(v => ({
    ...v,
    capacity: v.capacity !== null && v.capacity !== undefined ? Number(v.capacity) : null,
  }));
}

module.exports = {
  list: async (user, query) => {
    const result = await crud.list(config, user, query);
    result.items = enrich(result.items);
    return result;
  },
  listPublic: async (query) => {
    const result = await crud.list(config, null, { ...query, approvalStatus: 'APPROVED' });
    result.items = enrich(result.items);
    return result;
  },
  getById: async (user, id) => {
    const venue = await crud.getById(config, user, id);
    return enrich(venue)[0];
  },
  create: async (user, data) => {
    const venue = await crud.create(config, user, {
      ...data,
      approvalStatus: data.approvalStatus || 'PENDING',
    });
    await logAudit({
      actorId: user?.id,
      action: 'VENUE_CREATED',
      entity: 'Venue',
      entityId: venue.id,
      description: `Venue "${venue.venueName}" created`,
      newValue: { venueName: venue.venueName, city: venue.city },
    });
    return venue;
  },
  update: async (user, id, data) => {
    const existing = await crud.getById(config, user, id);
    const updated = await crud.update(config, user, id, data);

    const toApproved = data.approvalStatus === 'APPROVED' && existing.approvalStatus !== 'APPROVED';
    const toRejected = data.approvalStatus === 'REJECTED' && existing.approvalStatus !== 'REJECTED';
    if (toApproved || toRejected) {
      const admins = await prisma.user.findMany({ where: { role: 'ADMIN' }, select: { id: true } });
      const verb = toApproved ? 'approved' : 'rejected';
      for (const admin of admins) {
        if (admin.id === user?.id) continue;
        await notify({
          recipientId: admin.id,
          senderId: user?.id,
          type: 'SYSTEM',
          title: `Venue ${verb}`,
          message: `Venue "${updated.venueName}" has been ${verb} by ${user?.fullName || 'a team member'}.`,
        });
      }
      await logAudit({
        actorId: user?.id,
        action: toApproved ? 'VENUE_APPROVED' : 'VENUE_REJECTED',
        entity: 'Venue',
        entityId: id,
        description: `Venue "${updated.venueName}" ${verb}`,
        prevValue: existing.approvalStatus,
        newValue: updated.approvalStatus,
      });
    } else {
      await logAudit({
        actorId: user?.id,
        action: 'VENUE_UPDATED',
        entity: 'Venue',
        entityId: id,
        description: `Venue "${updated.venueName}" updated`,
      });
    }
    return updated;
  },
  remove: async (user, id) => {
    const existing = await crud.getById(config, user, id);
    const result = await crud.remove(config, user, id);
    await logAudit({
      actorId: user?.id,
      action: 'VENUE_DELETED',
      entity: 'Venue',
      entityId: id,
      description: `Venue "${existing.venueName}" deleted`,
    });
    return result;
  },
  listAvailable: async (date) => {
    if (!date) {
      const result = await crud.list(config, null, { approvalStatus: 'APPROVED' });
      result.items = enrich(result.items);
      return result;
    }
    const day = new Date(date);
    const booked = await prisma.wedding.findMany({
      where: { weddingDate: day, venueId: { not: null } },
      select: { venueId: true },
    });
    const taken = new Set(booked.map((w) => w.venueId));
    const result = await crud.list(config, null, { approvalStatus: 'APPROVED' });
    result.items = enrich(result.items.filter((v) => !taken.has(v.id) && v.availabilityStatus !== 'BOOKED'));
    return result;
  },
};
