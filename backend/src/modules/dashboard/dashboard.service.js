const prisma = require('../../config/prisma');

function weddingScope(user) {
  if (user.role === 'ADMIN') return {};
  if (user.role === 'PLANNER') return {
    OR: [
      { plannerId: user.id },
      { client: { plannerId: user.id } },
    ],
  };
  return { clientId: user.id };
}

async function getDashboard(user) {
  const scope = weddingScope(user);
  const [weddings, guests, vendors, payments, tasks, upcomingEvents, notifications, rsvpGroups, expenses] = await Promise.all([
    prisma.wedding.count({ where: scope }),
    prisma.guest.count({ where: { wedding: scope } }),
    prisma.vendor.count({ where: user.role === 'CLIENT' ? { approvalStatus: 'APPROVED' } : {} }),
    prisma.payment.findMany({ where: { wedding: scope } }),
    prisma.task.groupBy({ by: ['status'], where: { wedding: scope }, _count: { status: true } }),
    prisma.wedding.findMany({
      where: { ...scope, weddingDate: { gte: new Date() } },
      orderBy: { weddingDate: 'asc' },
      take: 8,
      include: { couple: true, venue: true },
    }),
    prisma.notification.findMany({ where: { recipientId: user.id }, orderBy: { createdAt: 'desc' }, take: 8 }),
    prisma.rSVP.groupBy({ by: ['responseStatus'], where: { wedding: scope }, _count: { responseStatus: true } }),
    prisma.expense.findMany({ where: { wedding: scope }, orderBy: { expenseDate: 'asc' } }),
  ]);

  const totalPaid = payments.filter((p) => p.paymentStatus === 'PAID').reduce((sum, p) => sum + Number(p.amount), 0);
  const totalPending = payments.filter((p) => p.paymentStatus !== 'PAID').reduce((sum, p) => sum + Number(p.amount), 0);

  const rsvpData = rsvpGroups.map((g) => ({
    name: g.responseStatus,
    value: g._count.responseStatus,
  }));

  const monthMap = {};
  for (const e of expenses) {
    const m = new Date(e.expenseDate).toLocaleString('en-US', { month: 'short' });
    monthMap[m] = (monthMap[m] || 0) + Number(e.amount);
  }
  const budgetChartData = Object.entries(monthMap).map(([month, spent]) => ({ month, spent }));

  const result = {
    cards: { weddings, guests, vendors, totalPaid, totalPending },
    tasksByStatus: tasks,
    upcomingEvents,
    notifications,
    rsvpData,
    budgetChartData,
  };

  if (user.role === 'ADMIN') {
    const [totalPlanners, totalClients, plannersWithWeddings, allUsers, budgetAgg] = await Promise.all([
      prisma.user.count({ where: { role: 'PLANNER' } }),
      prisma.user.count({ where: { role: 'CLIENT' } }),
      prisma.user.findMany({
        where: { role: 'PLANNER' },
        select: {
          id: true,
          fullName: true,
          email: true,
          weddingsPlanned: {
            select: { id: true, title: true, progressPercentage: true, status: true, weddingDate: true },
            orderBy: { createdAt: 'desc' },
          },
        },
      }),
      prisma.user.findMany({
        orderBy: { createdAt: 'asc' },
        select: { id: true, fullName: true, email: true, phone: true, role: true, status: true, createdAt: true },
      }),
      prisma.budget.aggregate({ _sum: { totalBudget: true, spentAmount: true } }),
    ]);

    const plannerProgress = plannersWithWeddings.map((p) => ({
      id: p.id,
      name: p.fullName,
      email: p.email,
      weddingCount: p.weddingsPlanned.length,
      avgProgress: p.weddingsPlanned.length
        ? Math.round(p.weddingsPlanned.reduce((s, w) => s + w.progressPercentage, 0) / p.weddingsPlanned.length)
        : 0,
      weddings: p.weddingsPlanned,
    }));

    result.adminStats = {
      totalPlanners,
      totalClients,
      totalWeddingBudget: Number(budgetAgg._sum.totalBudget || 0),
      totalWeddingSpent: Number(budgetAgg._sum.spentAmount || 0),
      plannerProgress,
      users: allUsers,
    };
  }

  return result;
}

module.exports = { getDashboard };