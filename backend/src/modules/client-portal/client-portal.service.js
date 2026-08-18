const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const crudService = require('../common/crud.service');
const { getModelConfig } = require('../../data/modelConfigs');

const config = getModelConfig("ClientPortal");

async function getMyPortal(user) {
  if (!user) throw new ApiError(401, 'Authentication required');

  if (user.role === 'CLIENT') {
    const weddings = await prisma.wedding.findMany({
      where: { clientId: user.id },
      orderBy: { weddingDate: 'asc' },
      include: {
        couple: true,
        venue: true,
        budget: true,
        planner: { select: { id: true, fullName: true, email: true } },
        _count: { select: { guests: true, tasks: true } },
      },
    });

    const isFinished = (x) => x.status === 'COMPLETED' || x.status === 'CANCELLED' || (x.weddingDate && x.weddingDate < new Date() && x.status !== 'PLANNING');
    const wedding = weddings.find((x) => !isFinished(x)) || null;
    const history = weddings.filter(isFinished);

    const summaryWeddingId = wedding?.id || history[history.length - 1]?.id;

    const guestSummary = await prisma.guest.groupBy({
      by: ['guestSide'],
      where: { weddingId: summaryWeddingId },
      _count: { id: true },
    });

    const rsvpSummary = await prisma.rSVP.groupBy({
      by: ['responseStatus'],
      where: { weddingId: summaryWeddingId },
      _count: { id: true },
    });

    const recentTasks = summaryWeddingId ? await prisma.task.findMany({
      where: { weddingId: summaryWeddingId },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }) : [];

    const bookingRequests = await prisma.bookingRequest.findMany({
      where: { clientId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const shape = (x) => x ? {
      id: x.id,
      title: x.title,
      weddingDate: x.weddingDate,
      status: x.status,
      progressPercentage: x.progressPercentage,
      theme: x.theme,
      venue: x.venue,
      couple: x.couple,
      budget: x.budget,
      planner: x.planner,
      guestCount: x._count.guests,
      taskCount: x._count.tasks,
    } : null;

    return {
      role: 'CLIENT',
      clientInfo: { id: user.id, fullName: user.fullName, email: user.email },
      wedding: shape(wedding),
      history: history.map(shape),
      weddingCount: weddings.length,
      bookingRequests: await Promise.all(bookingRequests.map(async (r) => {
        let totalExpense = 0;
        if (r.status === 'APPROVED') {
          const wedding = await prisma.wedding.findFirst({
            where: { bookingRequestId: r.id },
            select: { id: true }
          });
          if (wedding) {
            const expenses = await prisma.expense.aggregate({
              where: { weddingId: wedding.id },
              _sum: { amount: true }
            });
            totalExpense = Number(expenses._sum.amount || 0);
          }
        }
        return {
          id: r.id,
          clientName: r.clientName,
          email: r.email,
          phone: r.phone,
          weddingDate: r.weddingDate,
          expectedGuest: r.expectedGuest,
          budget: r.budget,
          preferredLocation: r.preferredLocation,
          status: r.status,
          message: r.message,
          createdAt: r.createdAt,
          paymentMethod: r.paymentMethod,
          paymentNumber: r.paymentNumber,
          depositAmount: r.depositAmount,
          totalExpense,
        };
      })),
      guestSummary,
      rsvpSummary,
      recentTasks,
    };
  }

  if (user.role === 'PLANNER') {
    const clients = await prisma.user.findMany({
      where: { role: 'CLIENT', plannerId: user.id },
      select: {
        id: true, fullName: true, email: true, phone: true,
        weddingsOwned: {
          select: {
            id: true, title: true, weddingDate: true, status: true, progressPercentage: true,
            venue: { select: { venueName: true } },
            couple: { select: { groomName: true, brideName: true } },
            _count: { select: { guests: true, tasks: true } },
          },
          orderBy: { weddingDate: 'asc' },
        },
      },
    });

    const totalClients = clients.length;
    const totalWeddings = clients.reduce((sum, c) => sum + c.weddingsOwned.length, 0);
    const activeWeddings = clients.reduce((sum, c) => sum + c.weddingsOwned.filter(w => w.status !== 'COMPLETED' && w.status !== 'CANCELLED').length, 0);

    return {
      role: 'PLANNER',
      plannerInfo: { id: user.id, fullName: user.fullName, email: user.email },
      stats: { totalClients, totalWeddings, activeWeddings },
      clients: clients.map(c => ({
        id: c.id,
        fullName: c.fullName,
        email: c.email,
        phone: c.phone,
        weddings: c.weddingsOwned.map(w => ({
          id: w.id,
          title: w.title,
          weddingDate: w.weddingDate,
          status: w.status,
          progressPercentage: w.progressPercentage,
          venue: w.venue?.venueName || '',
          couple: w.couple ? `${w.couple.groomName} & ${w.couple.brideName}` : '',
          guestCount: w._count.guests,
          taskCount: w._count.tasks,
        })),
      })),
    };
  }

  // ADMIN
  const planners = await prisma.user.findMany({
    where: { role: 'PLANNER' },
    select: {
      id: true, fullName: true, email: true,
      _count: { select: { clients: true, weddingsPlanned: true } },
      clients: {
        select: {
          id: true, fullName: true, email: true,
          weddingsOwned: {
            select: { id: true, title: true, status: true, progressPercentage: true, weddingDate: true },
          },
        },
      },
    },
  });

  const unassigned = await prisma.user.findMany({
    where: { role: 'CLIENT', plannerId: null },
    select: {
      id: true, fullName: true, email: true,
      weddingsOwned: {
        select: { id: true, title: true, status: true, progressPercentage: true, weddingDate: true },
      },
    },
  });

  return {
    role: 'ADMIN',
    adminInfo: { id: user.id, fullName: user.fullName },
    groups: planners.map(p => ({
      plannerId: p.id,
      plannerName: p.fullName,
      plannerEmail: p.email,
      clientCount: p._count.clients,
      weddingCount: p._count.weddingsPlanned,
      clients: p.clients.map(c => ({
        id: c.id,
        fullName: c.fullName,
        email: c.email,
        weddings: c.weddingsOwned,
      })),
    })),
    unassignedClients: unassigned.map(c => ({
      id: c.id, fullName: c.fullName, email: c.email, weddings: c.weddingsOwned,
    })),
    stats: {
      totalPlanners: planners.length,
      totalClients: planners.reduce((s, p) => s + p._count.clients, 0) + unassigned.length,
    },
  };
}

async function payDeposit(user, data) {
  if (!user) throw new ApiError(401, 'Authentication required');
  const wedding = await prisma.wedding.findFirst({ where: { clientId: user.id } });
  if (!wedding) throw new ApiError(400, 'No wedding found for this account');
  const amount = Number(data.amount);
  if (!amount || amount <= 0) throw new ApiError(400, 'A valid amount is required');
  const payment = await prisma.payment.create({
    data: {
      weddingId: wedding.id,
      amount,
      paymentMethod: data.paymentMethod || 'CASH',
      paidById: user.id,
      paymentStatus: 'PENDING',
      paymentType: 'TEST_GATEWAY',
    },
  });
  return payment;
}

module.exports = { ...crudService, getMyPortal, payDeposit };
