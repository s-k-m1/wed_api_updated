const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');

const config = getModelConfig("Budget");

function toNumber(v) {
  return v === null || v === undefined ? 0 : Number(v);
}

function validateTotal(value) {
  if (value === undefined || value === null || value === '') {
    throw new ApiError(400, 'Total budget is required');
  }
  const n = Number(value);
  if (Number.isNaN(n) || n < 0) {
    throw new ApiError(400, 'Total budget must be a positive number');
  }
}

async function recompute(budgetId, totalBudget) {
  const budget = await prisma.budget.findUnique({
    where: { id: budgetId },
    include: { expenses: { select: { amount: true } } },
  });
  const spent = budget.expenses.reduce((sum, e) => sum + toNumber(e.amount), 0);
  const total = totalBudget !== undefined ? toNumber(totalBudget) : toNumber(budget.totalBudget);
  const remaining = total - spent;
  return prisma.budget.update({
    where: { id: budgetId },
    data: { spentAmount: spent, remainingBudget: Math.max(0, remaining) },
  });
}

module.exports = {
  list: (user, query) => crud.list(config, user, query),
  getById: (user, id) => crud.getById(config, user, id),
  create: async (user, data) => {
    validateTotal(data.totalBudget);
    await crud.assertWeddingAccess(user, data.weddingId);
    const existing = await prisma.budget.findUnique({ where: { weddingId: data.weddingId } });
    if (existing) {
      throw new ApiError(409, 'This wedding already has a budget');
    }
    const budget = await crud.create(config, user, {
      ...data,
      spentAmount: 0,
      remainingBudget: toNumber(data.totalBudget),
    });
    await recompute(budget.id, toNumber(data.totalBudget));
    await logAudit({
      actorId: user?.id,
      action: 'BUDGET_CREATED',
      entity: 'Budget',
      entityId: budget.id,
      description: `Wedding budget set to ${toNumber(data.totalBudget)}`,
      newValue: { totalBudget: toNumber(data.totalBudget), weddingId: budget.weddingId },
    });
    return budget;
  },
  update: async (user, id, data) => {
    const existing = await crud.getById(config, user, id);
    if (data.totalBudget !== undefined) validateTotal(data.totalBudget);
    const updated = await crud.update(config, user, id, data);
    await recompute(id, data.totalBudget);
    if (data.totalBudget !== undefined && toNumber(data.totalBudget) !== toNumber(existing.totalBudget)) {
      await logAudit({
        actorId: user?.id,
        action: 'BUDGET_CHANGED',
        entity: 'Budget',
        entityId: id,
        description: `Wedding budget changed from ${toNumber(existing.totalBudget)} to ${toNumber(data.totalBudget)}`,
        prevValue: { totalBudget: toNumber(existing.totalBudget) },
        newValue: { totalBudget: toNumber(data.totalBudget) },
      });
    }
    return updated;
  },
  remove: (user, id) => crud.remove(config, user, id),
};
