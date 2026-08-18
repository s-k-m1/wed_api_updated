const { getModelConfig } = require('../../data/modelConfigs');
const ApiError = require('../../utils/ApiError');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const { weddingScope } = require('../common/crud.service');

const config = getModelConfig("SeatingAssignment");

const INCLUDE = {
  guest: { select: { id: true, fullName: true, guestSide: true, vip: true, mealPreference: true } },
  table: { select: { id: true, tableName: true, weddingId: true } },
};

function enrich(items) {
  return items.map((i) => ({
    ...i,
    guestName: i.guest?.fullName || null,
    guestSide: i.guest?.guestSide || null,
    vip: i.guest?.vip || false,
    mealPreference: i.guest?.mealPreference || null,
    tableName: i.table?.tableName || null,
    weddingId: i.table?.weddingId || null,
  }));
}

module.exports = {
  list: async (user, query) => {
    if (user && user.role !== 'ADMIN') {
      const scope = weddingScope(user);
      const tables = await prisma.seatingTable.findMany({ where: scope, select: { id: true } });
      query = { ...query, tableId: tables.map((t) => t.id).join(',') };
    }
    const page = Math.max(Number(query.page || 1), 1);
    const limit = Math.min(Math.max(Number(query.limit || 100), 1), 1000);
    const skip = (page - 1) * limit;
    const where = {};
    if (query.tableId) where.tableId = { in: query.tableId.split(',') };
    if (query.weddingId) where.table = { weddingId: query.weddingId };
    const [items, total] = await Promise.all([
      prisma.seatingAssignment.findMany({ where, skip, take: limit, include: INCLUDE, orderBy: { createdAt: 'asc' } }),
      prisma.seatingAssignment.count({ where }),
    ]);
    return { items: enrich(items), meta: crud.pageMeta(page, limit, total) };
  },
  getById: async (user, id) => {
    const item = await prisma.seatingAssignment.findFirst({ where: { id }, include: INCLUDE });
    if (!item) throw new ApiError(404, 'Seating assignment not found');
    return enrich([item])[0];
  },
  create: (user, data) => crud.create(config, user, data),
  update: (user, id, data) => crud.update(config, user, id, data),
  remove: (user, id) => crud.remove(config, user, id),
};