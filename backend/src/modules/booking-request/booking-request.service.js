const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');
const { notify } = require('../../utils/notify');
const { isPastDate, isValidDate } = require('../../utils/dates');
const crypto = require('crypto');

const config = getModelConfig("BookingRequest");

function validateDateFields(data) {
  if (data.weddingDate !== undefined) {
    if (!isValidDate(data.weddingDate)) {
      throw new ApiError(400, 'weddingDate must be a valid date');
    }
    if (isPastDate(data.weddingDate)) {
      throw new ApiError(400, 'The wedding date cannot be in the past');
    }
  }
}

module.exports = {
  list: (user, query) => crud.list(config, user, query),
  getById: (user, id) => crud.getById(config, user, id),
  create: async (user, data) => {
    validateDateFields(data);
    if (data.expectedGuest !== undefined && Number(data.expectedGuest) < 1) {
      throw new ApiError(400, 'Expected guests must be at least 1');
    }
    if (data.budget !== undefined && Number(data.budget) < 0) {
      throw new ApiError(400, 'Budget cannot be negative');
    }
    const isPlanner = user?.role === 'PLANNER';
    const request = await crud.create(config, user, {
      ...data,
      status: data.status || 'PENDING',
      clientId: data.clientId || (isPlanner ? null : user?.id || null),
      plannerId: data.plannerId || (isPlanner ? user?.id : null),
    });
    await logAudit({
      actorId: user?.id,
      action: 'BOOKING_REQUEST_CREATED',
      entity: 'BookingRequest',
      entityId: request.id,
      description: `Booking request received from ${request.clientName}`,
      newValue: { clientName: request.clientName, weddingDate: request.weddingDate },
    });
    if (request.plannerId) {
      const withPlanner = await prisma.bookingRequest.findUnique({
        where: { id: request.id },
        include: { planner: { select: { id: true, fullName: true } } },
      });
      return withPlanner || request;
    }
    return request;
  },
  update: async (user, id, data) => {
    const existing = await crud.getById(config, user, id);
    validateDateFields(data);
    const updated = await crud.update(config, user, id, data);
    const status = data.status || existing.status;

    if (status === 'APPROVED' && existing.status !== 'APPROVED') {
      const plannerId = updated.plannerId || (user && user.role !== 'CLIENT' ? user.id : null);
      const wedding = await approveAndCreateWedding(updated, user, plannerId);
      if (plannerId && !updated.plannerId) {
        await prisma.bookingRequest.update({ where: { id }, data: { plannerId } });
      }
      updated.weddingId = wedding.id;
      const clientId = existing.clientId || wedding.clientId;
      if (clientId) {
        await notify({
          recipientId: clientId,
          senderId: user?.id,
          type: 'SYSTEM',
          title: 'Booking approved',
          message: `Your booking request for ${updated.weddingDate ? updated.weddingDate.toISOString().slice(0, 10) : 'your wedding date'} has been approved. Welcome aboard!`,
          priority: 'HIGH',
        });
      }
      await logAudit({
        actorId: user?.id,
        action: 'BOOKING_APPROVED',
        entity: 'BookingRequest',
        entityId: id,
        description: `Booking request of ${updated.clientName} approved`,
        prevValue: 'PENDING',
        newValue: { status: 'APPROVED', weddingId: wedding.id },
      });
    } else if (status === 'REJECTED' && existing.status !== 'REJECTED') {
      if (existing.clientId) {
        await notify({
          recipientId: existing.clientId,
          senderId: user?.id,
          type: 'SYSTEM',
          title: 'Booking request declined',
          message: `We are sorry, but your booking request (${updated.clientName}) could not be accepted at this time.`,
          priority: 'HIGH',
        });
      }
      await logAudit({
        actorId: user?.id,
        action: 'BOOKING_REJECTED',
        entity: 'BookingRequest',
        entityId: id,
        description: `Booking request of ${updated.clientName} rejected`,
        prevValue: 'PENDING',
        newValue: 'REJECTED',
      });
    } else {
      await logAudit({
        actorId: user?.id,
        action: 'BOOKING_REQUEST_UPDATED',
        entity: 'BookingRequest',
        entityId: id,
        description: `Booking request of ${updated.clientName} updated`,
      });
    }
    return updated;
  },
  remove: (user, id) => crud.remove(config, user, id),
};

async function approveAndCreateWedding(request, actor, plannerId) {
  let client = request.clientId
    ? await prisma.user.findUnique({ where: { id: request.clientId } })
    : null;
  if (!client) {
    client = await prisma.user.findUnique({ where: { email: request.email } });
  }
  if (!client) {
    const randomPassword = crypto.randomBytes(8).toString('hex');
    client = await prisma.user.create({
      data: {
        fullName: request.clientName,
        email: request.email,
        phone: request.phone || '',
        password: randomPassword,
        role: 'CLIENT',
      },
    });
    await logAudit({
      actorId: actor?.id,
      action: 'CLIENT_AUTO_CREATED',
      entity: 'User',
      entityId: client.id,
      description: `Client account auto-created from booking request (temporary password, use "forgot password" to set a new one)`,
      newValue: { fullName: client.fullName, email: client.email },
    });
  }

  const existing = await prisma.wedding.findFirst({
    where: { clientId: client.id, status: { in: ['CONFIRMED', 'PLANNING'] } },
    select: { id: true },
  });
  if (existing) {
    throw new ApiError(409, 'This client already has an active wedding');
  }

  const resolvedPlannerId = plannerId || null;
  if (request.venueId) {
    const venue = await prisma.venue.findUnique({ where: { id: request.venueId }, select: { approvalStatus: true } });
    if (!venue) throw new ApiError(400, 'Selected venue does not exist');
    if (venue.approvalStatus !== 'APPROVED') {
      throw new ApiError(400, 'Only approved venues can be selected for a wedding');
    }
  }

  const wedding = await prisma.wedding.create({
    data: {
      clientId: client.id,
      plannerId: resolvedPlannerId,
      venueId: request.venueId || null,
      title: `${request.clientName}'s Wedding`,
      weddingDate: request.weddingDate || new Date(Date.now() + 90 * 24 * 3600 * 1000),
      expectedGuest: request.expectedGuest || null,
      theme: request.preferredLocation ? `Wedding in ${request.preferredLocation}` : null,
      status: 'CONFIRMED',
      notes: request.message || null,
      bookingRequestId: request.id,
    },
  });

  if (resolvedPlannerId) {
    await prisma.user.updateMany({
      where: { id: client.id },
      data: { plannerId: resolvedPlannerId },
    });
  }

  await prisma.budget.create({
    data: { weddingId: wedding.id, totalBudget: request.budget || 0, spentAmount: 0, remainingBudget: request.budget || 0 },
  });

  const vendorIds = String(request.vendorIds || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s);
  if (vendorIds.length) {
    const validVendors = await prisma.vendor.findMany({
      where: { id: { in: vendorIds }, approvalStatus: 'APPROVED' },
      select: { id: true, startingPrice: true },
    });
    if (validVendors.length) {
      await prisma.weddingVendor.createMany({
        data: validVendors.map((v) => ({
          weddingId: wedding.id,
          vendorId: v.id,
          serviceType: null,
          contractPrice: v.startingPrice || undefined,
          status: 'REQUESTED',
        })),
      });
    }
  }

  await prisma.calendarEvent.create({
    data: {
      weddingId: wedding.id,
      createdById: actor?.id,
      title: wedding.title,
      eventType: 'WEDDING',
      startDateTime: wedding.weddingDate,
    },
  });

  if (request.paymentMethod || request.depositAmount) {
    const deposit = Number(request.depositAmount || 0);
    if (deposit > 0) {
      const paymentStatus = request.paymentStatus === 'PAID' ? 'PAID' : 'PENDING';
      await prisma.payment.create({
        data: {
          weddingId: wedding.id,
          amount: deposit,
          paymentMethod: request.paymentMethod === 'ESEWA' || request.paymentMethod === 'KHALTI'
            ? request.paymentMethod
            : request.paymentMethod || 'CASH',
          paidById: client.id,
          paymentStatus,
          paymentType: 'BOOKING_DEPOSIT',
          transactionId: request.paymentNumber || null,
          notes: `Booking deposit for ${request.clientName}'s wedding`,
        },
      });
      await logAudit({
        actorId: actor?.id,
        action: paymentStatus === 'PAID' ? 'BOOKING_DEPOSIT_RECEIVED' : 'BOOKING_DEPOSIT_PENDING',
        entity: 'Payment',
        entityId: wedding.id,
        description: `Booking deposit of ${deposit} ${paymentStatus === 'PAID' ? 'received' : 'recorded as pending'} from ${request.clientName}`,
        newValue: { weddingId: wedding.id, amount: deposit, paymentMethod: request.paymentMethod, paymentStatus },
      });
    }
  }

  return wedding;
}
