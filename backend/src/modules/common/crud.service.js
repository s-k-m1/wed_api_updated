const bcrypt = require('bcrypt');
const { Prisma } = require('@prisma/client');
const prisma = require('../../config/prisma');
const env = require('../../config/env');
const ApiError = require('../../utils/ApiError');
const { canEditField } = require('../../utils/permissions');

const RESERVED = ['q', 'page', 'limit', 'sortBy', 'sortOrder'];

function publicUserSelect() {
  return {
    id: true,
    fullName: true,
    email: true,
    phone: true,
    profilePhoto: true,
    role: true,
    status: true,
    createdAt: true,
    updatedAt: true,
  };
}

function sanitizeRecord(model, record) {
  if (!record) return record;
  if (Array.isArray(record)) return record.map((item) => sanitizeRecord(model, item));
  if (model === 'User') {
    const { password, otp, otpExpiry, ...safe } = record;
    return safe;
  }
  return record;
}

function fieldMap(config) {
  return Object.fromEntries(config.fields.map((field) => [field.name, field]));
}

function parseByType(field, value) {
  if (value === undefined || value === null || value === '') return null;
  if (field.type === 'Int') return Number.parseInt(value, 10);
  if (field.type === 'Float') return Number.parseFloat(value);
  if (field.type === 'Decimal') return new Prisma.Decimal(value);
  if (field.type === 'Boolean') return value === true || value === 'true' || value === '1';
  if (field.type === 'DateTime') return new Date(value);
  return value;
}

async function buildData(config, user, body, mode = 'create') {
  const fields = fieldMap(config);
  const allowed = new Set(config.editableFields);
  const data = {};
  const action = mode === 'create' ? 'create' : 'update';
  Object.entries(body || {}).forEach(([key, value]) => {
    if (!allowed.has(key) || !fields[key]) return;
    const allowedField = canEditField(user, config, key, action);
    if (allowedField === false) return;
    data[key] = parseByType(fields[key], value);
  });

  if (config.model === 'User') {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, env.bcryptSaltRounds);
    } else if (mode === 'update') {
      delete data.password;
    }
  }

  return data;
}

function weddingScope(user) {
  if (!user) return {};
  if (user.role === 'ADMIN') return {};
  if (user.role === 'PLANNER') return {
    OR: [
      { plannerId: user.id },
      { client: { plannerId: user.id } },
    ],
  };
  return { clientId: user.id };
}

async function assertWeddingAccess(user, weddingId) {
  if (!user || !weddingId) return;
  if (user.role === 'ADMIN') return;
  const wedding = await prisma.wedding.findFirst({ where: { id: weddingId, ...weddingScope(user) }, select: { id: true } });
  if (!wedding) throw new ApiError(403, 'You do not have access to this wedding');
}

async function assertUserScoped(user, userId) {
  if (!user) return;
  if (user.role === 'ADMIN') return;
  if (user.id === userId) return;
  if (user.role === 'PLANNER') {
    const client = await prisma.user.findUnique({ where: { id: userId }, select: { plannerId: true, role: true } });
    if (client && client.plannerId === user.id) return;
  }
  throw new ApiError(403, 'You can only manage users assigned to you');
}

function getScope(config, user) {
  if (!user || user.role === 'ADMIN') return {};
  const model = config.model;
  if (model === 'User') {
    if (user.role === 'PLANNER') return { OR: [{ id: user.id }, { role: 'CLIENT', plannerId: user.id }] };
    return { id: user.id };
  }
  if (model === 'Wedding') return weddingScope(user);
  if (model === 'BookingRequest') {
    if (user.role === 'CLIENT') return { OR: [{ clientId: user.id }, { email: user.email }] };
    if (user.role === 'PLANNER') return { OR: [{ plannerId: user.id }, { plannerId: null }, { wedding: { client: { plannerId: user.id } } }] };
    return {};
  }
  if (model === 'Notification') return { recipientId: user.id };
  if (model === 'Notice') {
    if (user.role === 'PLANNER') return { OR: [{ targetType: { in: ['ALL', 'CLIENTS_ONLY', 'PLANNERS_ONLY'] } }] };
    return { targetType: { in: ['ALL', 'CLIENTS_ONLY'] } };
  }
  if (model === 'ClientPortal') {
    if (user.role === 'PLANNER') return { client: { plannerId: user.id } };
    if (user.role === 'CLIENT') return { clientId: user.id };
    return {};
  }
  if (model === 'VendorReview') {
    if (user.role === 'CLIENT') return { userId: user.id };
    return {};
  }
  if (model === 'Venue' || model === 'Vendor') {
    if (user.role === 'CLIENT') return { approvalStatus: 'APPROVED' };
    return {};
  }
  if (model === 'InvitationTemplate') return {};
  if (model === 'SeatingAssignment') return { guest: { wedding: weddingScope(user) } };
  if (['Guest', 'Couple', 'Invitation', 'RSVP', 'SeatingTable', 'WeddingVendor', 'Budget', 'Expense', 'Payment', 'Task', 'CalendarEvent', 'Report'].includes(model)) {
    return { wedding: weddingScope(user) };
  }
  return {};
}

function mergeAnd(...conditions) {
  const and = conditions.filter((condition) => condition && Object.keys(condition).length);
  if (!and.length) return {};
  if (and.length === 1) return and[0];
  return { AND: and };
}

function buildSearch(config, q) {
  if (!q || !config.searchableFields.length) return {};
  return {
    OR: config.searchableFields.map((field) => ({ [field]: { contains: q, mode: 'insensitive' } })),
  };
}

function buildFilters(config, query) {
  const fields = fieldMap(config);
  const filters = {};
  Object.entries(query || {}).forEach(([key, value]) => {
    if (RESERVED.includes(key) || value === undefined || value === '') return;
    if (!fields[key]) return;
    const field = fields[key];
    if (field.type === 'String') filters[key] = { contains: value, mode: 'insensitive' };
    else filters[key] = parseByType(field, value);
  });
  return filters;
}

function pageMeta(page, limit, total) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return { page, limit, total, totalPages, hasNextPage: page < totalPages, hasPreviousPage: page > 1 };
}

async function list(config, user, query) {
  const page = Math.max(Number(query.page || 1), 1);
  const limit = Math.min(Math.max(Number(query.limit || 10), 1), 100);
  const skip = (page - 1) * limit;
  const sortBy = config.sortableFields.includes(query.sortBy) ? query.sortBy : (config.sortableFields.includes('createdAt') ? 'createdAt' : config.sortableFields[0] || 'id');
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
  const where = mergeAnd(getScope(config, user), buildSearch(config, query.q), buildFilters(config, query));

  const [items, total] = await Promise.all([
    prisma[config.delegate].findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder } }),
    prisma[config.delegate].count({ where }),
  ]);

  return { items: sanitizeRecord(config.model, items), meta: pageMeta(page, limit, total) };
}

async function getById(config, user, id) {
  const where = mergeAnd({ id }, getScope(config, user));
  const item = await prisma[config.delegate].findFirst({ where });
  if (!item) throw new ApiError(404, `${config.title} not found`);
  return sanitizeRecord(config.model, item);
}

function enforceClientAssignments(config, user, data, mode) {
  if (!user) return data;
  if (user.role === 'CLIENT') {
    if (config.model === 'BookingRequest') data.clientId = user.id;
    if (config.model === 'VendorReview') data.userId = user.id;
    if (config.model === 'Wedding') data.clientId = user.id;
    if (config.model === 'Notification') data.recipientId = user.id;
    if (config.model === 'ClientPortal') data.clientId = user.id;
  }
  if (user.role === 'ADMIN') {
    if (config.model === 'Notice') data.createdById = user.id;
  }
  if (user.role === 'PLANNER') {
    if (config.model === 'Notice') data.createdById = user.id;
  }
  return data;
}

const WEDDING_LINKED = ['Guest', 'Couple', 'Invitation', 'RSVP', 'SeatingTable', 'WeddingVendor', 'Budget', 'Expense', 'Payment', 'Task', 'CalendarEvent', 'Report'];

async function create(config, user, body) {
  let data = await buildData(config, user, body, 'create');
  data = enforceClientAssignments(config, user, data, 'create');

  if (WEDDING_LINKED.includes(config.model) && data.weddingId) {
    await assertWeddingAccess(user, data.weddingId);
  }
  if (config.model === 'ClientPortal' && user?.role === 'PLANNER' && data.clientId) {
    const client = await prisma.user.findUnique({ where: { id: data.clientId }, select: { plannerId: true } });
    if (!client || client.plannerId !== user.id) {
      throw new ApiError(403, 'This client is not assigned to you');
    }
  }
  if (config.model === 'SeatingAssignment' && data.guestId) {
    const guest = await prisma.guest.findUnique({ where: { id: data.guestId }, select: { weddingId: true } });
    if (guest) await assertWeddingAccess(user, guest.weddingId);
    if (guest && data.tableId) {
      const table = await prisma.seatingTable.findUnique({ where: { id: data.tableId }, select: { weddingId: true } });
      if (table && table.weddingId !== guest.weddingId) {
        throw new ApiError(400, 'Seating table does not belong to the same wedding as the guest');
      }
    }
  }
  if (config.model === 'Wedding' && user?.role === 'PLANNER' && data.clientId) {
    const client = await prisma.user.findUnique({ where: { id: data.clientId }, select: { plannerId: true, role: true } });
    if (!client) throw new ApiError(404, 'Client not found');
    if (client.role !== 'CLIENT') throw new ApiError(400, 'Wedding client must be a CLIENT account');
    if (client.plannerId !== user.id) throw new ApiError(403, 'This client is not assigned to you');
  }
  if (config.model === 'Task' && data.weddingId && data.assignedToId && user?.role !== 'ADMIN') {
    const assignee = await prisma.user.findUnique({ where: { id: data.assignedToId }, select: { role: true, plannerId: true } });
    if (assignee && assignee.role === 'CLIENT') {
      const wedding = await prisma.wedding.findUnique({ where: { id: data.weddingId }, select: { clientId: true } });
      if (!wedding || wedding.clientId !== data.assignedToId) {
        throw new ApiError(403, 'Task can only be assigned to the client of this wedding');
      }
    }
  }
  if (config.model === 'Notification' && data.recipientId && user?.role === 'PLANNER') {
    const recipient = await prisma.user.findUnique({ where: { id: data.recipientId }, select: { role: true, plannerId: true } });
    if (!recipient || recipient.role !== 'CLIENT' || recipient.plannerId !== user.id) {
      throw new ApiError(403, 'You can only notify clients assigned to you');
    }
  }
  if (config.model === 'Wedding' && user?.role === 'PLANNER' && !data.plannerId) {
    data.plannerId = user.id;
  }
  const item = await prisma[config.delegate].create({ data });
  return sanitizeRecord(config.model, item);
}

async function update(config, user, id, body) {
  const existing = await getById(config, user, id);
  let data = await buildData(config, user, body, 'update');

  if (WEDDING_LINKED.includes(config.model) && data.weddingId && data.weddingId !== existing.weddingId) {
    await assertWeddingAccess(user, data.weddingId);
  }
  if (config.model === 'Wedding' && data.clientId && data.clientId !== existing.clientId && user?.role !== 'ADMIN') {
    await assertUserScoped(user, data.clientId);
  }
  if (config.model === 'Guest' && data.weddingId && data.weddingId !== existing.weddingId) {
    await assertWeddingAccess(user, data.weddingId);
  }
  if (config.model === 'ClientPortal' && data.clientId && data.clientId !== existing.clientId && user?.role === 'PLANNER') {
    const client = await prisma.user.findUnique({ where: { id: data.clientId }, select: { plannerId: true } });
    if (!client || client.plannerId !== user.id) {
      throw new ApiError(403, 'This client is not assigned to you');
    }
  }
  const item = await prisma[config.delegate].update({ where: { id }, data });
  return sanitizeRecord(config.model, item);
}

async function remove(config, user, id) {
  await getById(config, user, id);
  await prisma[config.delegate].delete({ where: { id } });
  return { id };
}

module.exports = { list, getById, create, update, remove, sanitizeRecord, publicUserSelect, weddingScope, assertWeddingAccess, pageMeta };
