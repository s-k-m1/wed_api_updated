const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');
const { notify } = require('../../utils/notify');

const config = getModelConfig("Vendor");

function enrich(items) {
  const list = Array.isArray(items) ? items : [items];
  return list.map(v => ({
    ...v,
    averageRating: v.averageRating !== null && v.averageRating !== undefined ? Number(v.averageRating) : null,
    startingPrice: v.startingPrice !== null && v.startingPrice !== undefined ? Number(v.startingPrice) : null,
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
    const vendor = await crud.getById(config, user, id);
    return enrich(vendor)[0];
  },
  create: async (user, data) => {
    const vendor = await crud.create(config, user, {
      ...data,
      approvalStatus: data.approvalStatus || 'PENDING',
    });
    await logAudit({
      actorId: user?.id,
      action: 'VENDOR_CREATED',
      entity: 'Vendor',
      entityId: vendor.id,
      description: `Vendor "${vendor.vendorName}" (${vendor.category}) created`,
      newValue: { vendorName: vendor.vendorName, category: vendor.category },
    });
    return vendor;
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
          type: 'VENDOR',
          title: `Vendor ${verb}`,
          message: `Vendor "${updated.vendorName}" (${updated.category}) has been ${verb} by ${user?.fullName || 'a team member'}.`,
        });
      }
      await logAudit({
        actorId: user?.id,
        action: toApproved ? 'VENDOR_APPROVED' : 'VENDOR_REJECTED',
        entity: 'Vendor',
        entityId: id,
        description: `Vendor "${updated.vendorName}" ${verb}`,
        prevValue: existing.approvalStatus,
        newValue: updated.approvalStatus,
      });
    } else {
      await logAudit({
        actorId: user?.id,
        action: 'VENDOR_UPDATED',
        entity: 'Vendor',
        entityId: id,
        description: `Vendor "${updated.vendorName}" updated`,
      });
    }
    return updated;
  },
  remove: async (user, id) => {
    const existing = await crud.getById(config, user, id);
    const result = await crud.remove(config, user, id);
    await logAudit({
      actorId: user?.id,
      action: 'VENDOR_DELETED',
      entity: 'Vendor',
      entityId: id,
      description: `Vendor "${existing.vendorName}" deleted`,
    });
    return result;
  },
};
