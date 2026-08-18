const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const { logAudit } = require('../../utils/audit');

const config = getModelConfig("RSVP");

function enrich(items) {
  const list = Array.isArray(items) ? items : [items];
  const ids = list.map(r => r.id);
  if (!ids.length) return Promise.resolve(list);
  return prisma.rSVP.findMany({
    where: { id: { in: ids } },
    include: { guest: { select: { id: true, fullName: true, email: true, phone: true } } },
  }).then(rows => {
    const map = Object.fromEntries(rows.map(r => [r.id, r]));
    return list.map(r => {
      const full = map[r.id] || {};
      return {
        ...r,
        guest: full.guest ? { id: full.guest.id, fullName: full.guest.fullName, email: full.guest.email } : null,
        guestName: full.guest?.fullName || null,
      };
    });
  });
}

module.exports = {
  list: async (user, query) => {
    const result = await crud.list(config, user, query);
    result.items = await enrich(result.items);
    return result;
  },
  getById: async (user, id) => {
    const rsvp = await crud.getById(config, user, id);
    return (await enrich([rsvp]))[0];
  },
  create: async (user, data) => {
    await crud.assertWeddingAccess(user, data.weddingId);
    const rsvp = await crud.create(config, user, {
      ...data,
      responseStatus: data.responseStatus || 'PENDING',
      numberOfGuest: data.numberOfGuest ?? 1,
    });
    await logAudit({
      actorId: user?.id,
      action: 'RSVP_RECEIVED',
      entity: 'RSVP',
      entityId: rsvp.id,
      description: `RSVP received (${rsvp.responseStatus}, ${rsvp.numberOfGuest} guest(s))`,
      newValue: { guestId: rsvp.guestId, responseStatus: rsvp.responseStatus, numberOfGuest: rsvp.numberOfGuest },
    });
    return rsvp;
  },
  update: async (user, id, data) => {
    const existing = await crud.getById(config, user, id);
    const updated = await crud.update(config, user, id, data);
    if (data.responseStatus && data.responseStatus !== existing.responseStatus) {
      await logAudit({
        actorId: user?.id,
        action: 'RSVP_UPDATED',
        entity: 'RSVP',
        entityId: id,
        description: `RSVP changed from ${existing.responseStatus} to ${updated.responseStatus}`,
        prevValue: existing.responseStatus,
        newValue: updated.responseStatus,
      });
    }
    return updated;
  },
  remove: async (user, id) => {
    const existing = await crud.getById(config, user, id);
    const result = await crud.remove(config, user, id);
    return result;
  },
};
