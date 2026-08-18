const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');

const config = getModelConfig("Report");

const REPORT_TYPES = [
  'WEDDING_SUMMARY',
  'BUDGET_SUMMARY',
  'GUEST_SUMMARY',
  'RSVP_SUMMARY',
  'VENDOR_SUMMARY',
  'EXPENSE_SUMMARY',
];

function toNumber(v) {
  return v === null || v === undefined ? 0 : Number(v);
}

async function assertWeddingAccess(user, weddingId) {
  await crud.assertWeddingAccess(user, weddingId);
  const wedding = await prisma.wedding.findUnique({ where: { id: weddingId }, select: { id: true } });
  if (!wedding) throw new ApiError(404, 'Wedding not found');
}

async function buildReportData(reportType, weddingId, dateStart, dateEnd) {
  const dateFilter = {
    ...(dateStart ? { gte: dateStart } : {}),
    ...(dateEnd ? { lte: dateEnd } : {}),
  };
  const dateRange = Object.keys(dateFilter).length ? { createdAt: dateFilter } : {};

  switch (reportType) {
    case 'WEDDING_SUMMARY': {
      const wedding = await prisma.wedding.findUnique({
        where: { id: weddingId },
        include: { couple: true, venue: true, budget: true },
      });
      return {
        wedding: {
          id: wedding.id,
          title: wedding.title,
          weddingDate: wedding.weddingDate,
          theme: wedding.theme,
          expectedGuest: wedding.expectedGuest,
          progressPercentage: wedding.progressPercentage,
          status: wedding.status,
        },
        couple: wedding.couple || null,
        venue: wedding.venue ? { id: wedding.venue.id, venueName: wedding.venue.venueName, location: wedding.venue.location } : null,
        budget: wedding.budget
          ? {
              totalBudget: toNumber(wedding.budget.totalBudget),
              spentAmount: toNumber(wedding.budget.spentAmount),
              remainingBudget: toNumber(wedding.budget.remainingBudget),
            }
          : null,
      };
    }
    case 'BUDGET_SUMMARY': {
      const [budget, expenses] = await Promise.all([
        prisma.budget.findUnique({ where: { weddingId } }),
        prisma.expense.findMany({ where: { weddingId, ...dateRange }, orderBy: { expenseDate: 'asc' } }),
      ]);
      return {
        budget: budget
          ? {
              totalBudget: toNumber(budget.totalBudget),
              spentAmount: toNumber(budget.spentAmount),
              remainingBudget: toNumber(budget.remainingBudget),
            }
          : null,
        totalSpent: expenses.reduce((sum, e) => sum + toNumber(e.amount), 0),
        expenses: expenses.map(e => ({
          id: e.id,
          category: e.category,
          description: e.description,
          amount: toNumber(e.amount),
          expenseDate: e.expenseDate,
          paymentStatus: e.paymentStatus,
        })),
      };
    }
    case 'GUEST_SUMMARY': {
      const groups = await prisma.guest.groupBy({
        by: ['guestSide'],
        where: { weddingId, ...dateRange },
        _count: { id: true },
      });
      return {
        total: groups.reduce((s, g) => s + g._count.id, 0),
        bySide: groups.map(g => ({ guestSide: g.guestSide, count: g._count.id })),
      };
    }
    case 'RSVP_SUMMARY': {
      const groups = await prisma.rSVP.groupBy({
        by: ['responseStatus'],
        where: { weddingId, ...dateRange },
        _count: { id: true },
      });
      const guests = await prisma.rSVP.findMany({
        where: { weddingId, responseStatus: 'ACCEPTED', ...dateRange },
        select: { numberOfGuest: true },
      });
      return {
        total: groups.reduce((s, g) => s + g._count.id, 0),
        confirmedGuests: guests.reduce((s, g) => s + toNumber(g.numberOfGuest), 0),
        byStatus: groups.map(g => ({ responseStatus: g.responseStatus, count: g._count.id })),
      };
    }
    case 'VENDOR_SUMMARY': {
      const weddingVendors = await prisma.weddingVendor.findMany({
        where: { weddingId, ...dateRange },
        include: { vendor: true },
      });
      const payments = await prisma.payment.findMany({ where: { weddingId, ...dateRange } });
      return {
        total: weddingVendors.length,
        totalContract: weddingVendors.reduce((s, wv) => s + toNumber(wv.contractPrice), 0),
        totalAdvancePaid: weddingVendors.reduce((s, wv) => s + toNumber(wv.advancePaid), 0),
        vendors: weddingVendors.map(wv => ({
          vendorName: wv.vendor.vendorName,
          category: wv.vendor.category,
          serviceType: wv.serviceType,
          contractPrice: toNumber(wv.contractPrice),
          advancePaid: toNumber(wv.advancePaid),
          remainingAmount: toNumber(wv.remainingAmount),
          status: wv.status,
        })),
        payments: {
          paid: payments.filter(p => p.paymentStatus === 'PAID').reduce((s, p) => s + toNumber(p.amount), 0),
          pending: payments.filter(p => p.paymentStatus !== 'PAID').reduce((s, p) => s + toNumber(p.amount), 0),
        },
      };
    }
    case 'EXPENSE_SUMMARY': {
      const expenses = await prisma.expense.findMany({ where: { weddingId, ...dateRange } });
      const byCategory = {};
      for (const e of expenses) {
        byCategory[e.category] = (byCategory[e.category] || 0) + toNumber(e.amount);
      }
      return {
        total: expenses.length,
        totalAmount: expenses.reduce((s, e) => s + toNumber(e.amount), 0),
        byCategory: Object.entries(byCategory).map(([category, amount]) => ({ category, amount })),
      };
    }
    default:
      throw new ApiError(400, 'Unsupported report type');
  }
}

module.exports = {
  list: (user, query) => crud.list(config, user, query),
  getById: (user, id) => crud.getById(config, user, id),
  create: (user, data) => crud.create(config, user, data),
  update: (user, id, data) => crud.update(config, user, id, data),
  remove: (user, id) => crud.remove(config, user, id),

  generate: async (user, { weddingId, reportType, dateRangeStart, dateRangeEnd }) => {
    if (!REPORT_TYPES.includes(reportType)) {
      throw new ApiError(400, `reportType must be one of: ${REPORT_TYPES.join(', ')}`);
    }
    await assertWeddingAccess(user, weddingId);
    const start = dateRangeStart ? new Date(dateRangeStart) : null;
    const end = dateRangeEnd ? new Date(dateRangeEnd) : null;
    if (start && end && start > end) {
      throw new ApiError(400, 'dateRangeStart cannot be after dateRangeEnd');
    }
    const data = await buildReportData(reportType, weddingId, start, end);
    const report = await prisma.report.create({
      data: {
        weddingId,
        generatedById: user?.id || null,
        reportType,
        dateRangeStart: start,
        dateRangeEnd: end,
      },
    });
    await logAudit({
      actorId: user?.id,
      action: 'REPORT_GENERATED',
      entity: 'Report',
      entityId: report.id,
      description: `${reportType} report generated`,
      newValue: { reportType, weddingId, dateRangeStart: start, dateRangeEnd: end },
    });
    return { ...report, data };
  },
};
