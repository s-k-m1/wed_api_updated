const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');

const config = getModelConfig("Expense");

function validateAmount(amount) {
  if (amount === undefined || amount === null || amount === '') {
    throw new ApiError(400, 'Expense amount is required');
  }
  const n = Number(amount);
  if (Number.isNaN(n) || n <= 0) {
    throw new ApiError(400, 'Expense amount must be a positive number');
  }
}

async function ensureBudget(weddingId) {
  let budget = await prisma.budget.findUnique({ where: { weddingId } });
  if (!budget) {
    budget = await prisma.budget.create({
      data: { weddingId, totalBudget: 0, spentAmount: 0, remainingBudget: 0 },
    });
  }
  return budget;
}

async function recomputeBudget(weddingId, excludedExpenseId = null) {
  const expenses = await prisma.expense.findMany({
    where: { weddingId, ...(excludedExpenseId ? { id: { not: excludedExpenseId } } : {}) },
    select: { amount: true },
  });
  const spent = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const budget = await ensureBudget(weddingId);
  const total = Number(budget.totalBudget || 0);
  const remaining = total - spent;
  return prisma.budget.update({
    where: { id: budget.id },
    data: { spentAmount: spent, remainingBudget: Math.max(0, remaining) },
  });
}

function toNumber(v) {
  return v === null || v === undefined ? 0 : Number(v);
}

module.exports = {
  list: (user, query) => crud.list(config, user, query),
  getById: (user, id) => crud.getById(config, user, id),
  create: async (user, data) => {
    validateAmount(data.amount);
    await crud.assertWeddingAccess(user, data.weddingId);
    const budget = await ensureBudget(data.weddingId);
    const expense = await crud.create(config, user, {
      ...data,
      budgetId: budget.id,
      paymentStatus: data.paymentStatus || 'UNPAID',
    });
    await recomputeBudget(data.weddingId);
    await logAudit({
      actorId: user?.id,
      action: 'EXPENSE_ADDED',
      entity: 'Expense',
      entityId: expense.id,
      description: `Expense of ${toNumber(expense.amount)} added (${expense.category})`,
      newValue: { amount: toNumber(expense.amount), category: expense.category, weddingId: expense.weddingId },
    });
    return expense;
  },
  update: async (user, id, data) => {
    const existing = await crud.getById(config, user, id);
    if (data.amount !== undefined) validateAmount(data.amount);
    const updated = await crud.update(config, user, id, data);
    await recomputeBudget(updated.weddingId || existing.weddingId, updated.id);
    await logAudit({
      actorId: user?.id,
      action: 'EXPENSE_UPDATED',
      entity: 'Expense',
      entityId: id,
      description: `Expense of ${toNumber(updated.amount)} updated`,
      prevValue: { amount: toNumber(existing.amount), category: existing.category },
      newValue: { amount: toNumber(updated.amount), category: updated.category },
    });
    return updated;
  },
  remove: async (user, id) => {
    const existing = await crud.getById(config, user, id);
    const result = await crud.remove(config, user, id);
    await recomputeBudget(existing.weddingId);
    await logAudit({
      actorId: user?.id,
      action: 'EXPENSE_DELETED',
      entity: 'Expense',
      entityId: id,
      description: `Expense of ${toNumber(existing.amount)} removed`,
    });
    return result;
  },
};
