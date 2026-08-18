const { getModelConfig } = require('../../data/modelConfigs');
const prisma = require('../../config/prisma');
const crud = require('../common/crud.service');
const { weddingScope } = crud;

const config = getModelConfig("SeatingTable");

module.exports = {
  list: async (user, query) => {
    const scope = weddingScope(user);
    const page = Math.max(Number(query.page || 1), 1);
    const limit = Math.min(Math.max(Number(query.limit || 100), 1), 1000);
    const skip = (page - 1) * limit;
    const where = user && user.role !== 'ADMIN' ? { wedding: scope } : {};
    if (query.weddingId) where.weddingId = query.weddingId;
    const [items, total] = await Promise.all([
      prisma.seatingTable.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'asc' },
        include: {
          wedding: { select: { id: true, title: true } },
          _count: { select: { assignments: true } },
        },
      }),
      prisma.seatingTable.count({ where }),
    ]);
    return {
      items: items.map((t) => ({
        ...t,
        weddingTitle: t.wedding?.title || null,
        assignedCount: t._count.assignments,
        full: t.capacity ? t._count.assignments >= t.capacity : false,
      })),
      meta: crud.pageMeta(page, limit, total),
    };
  },
  getById: (user, id) => crud.getById(config, user, id),
  create: (user, data) => crud.create(config, user, data),
  update: (user, id, data) => crud.update(config, user, id, data),
  remove: (user, id) => crud.remove(config, user, id),
};