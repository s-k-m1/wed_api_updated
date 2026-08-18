const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const { logAudit } = require('../../utils/audit');

const config = getModelConfig("Guest");

module.exports = {
  list: (user, query) => crud.list(config, user, query),
  getById: (user, id) => crud.getById(config, user, id),
  create: async (user, data) => {
    await crud.assertWeddingAccess(user, data.weddingId);
    const guest = await crud.create(config, user, data);
    await logAudit({
      actorId: user?.id,
      action: 'GUEST_ADDED',
      entity: 'Guest',
      entityId: guest.id,
      description: `Guest "${guest.fullName}" added to the guest list`,
      newValue: { fullName: guest.fullName, guestSide: guest.guestSide, guestGroup: guest.guestGroup },
    });
    return guest;
  },
  update: async (user, id, data) => {
    const existing = await crud.getById(config, user, id);
    const updated = await crud.update(config, user, id, data);
    await logAudit({
      actorId: user?.id,
      action: 'GUEST_UPDATED',
      entity: 'Guest',
      entityId: id,
      description: `Guest "${updated.fullName}" updated`,
      prevValue: { fullName: existing.fullName, guestSide: existing.guestSide, guestGroup: existing.guestGroup },
      newValue: { fullName: updated.fullName, guestSide: updated.guestSide, guestGroup: updated.guestGroup },
    });
    return updated;
  },
  remove: async (user, id) => {
    const existing = await crud.getById(config, user, id);
    const result = await crud.remove(config, user, id);
    await logAudit({
      actorId: user?.id,
      action: 'GUEST_REMOVED',
      entity: 'Guest',
      entityId: id,
      description: `Guest "${existing.fullName}" removed from the guest list`,
    });
    return result;
  },
};
