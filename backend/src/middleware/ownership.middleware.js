const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');

async function plannerOwnsClient(req, res, next) {
  try {
    if (!req.user) return next(new ApiError(401, 'Authentication required'));
    if (req.user.role !== 'PLANNER') return next();
    const clientId = req.params.clientId || req.body.clientId || req.query.clientId;
    if (!clientId) return next();
    const client = await prisma.user.findUnique({ where: { id: clientId }, select: { plannerId: true } });
    if (!client) return next(new ApiError(404, 'Client not found'));
    if (client.plannerId !== req.user.id) return next(new ApiError(403, 'This client is not assigned to you'));
    next();
  } catch (error) {
    next(error);
  }
}

async function clientOwnsData(req, res, next) {
  try {
    if (!req.user) return next(new ApiError(401, 'Authentication required'));
    if (req.user.role !== 'CLIENT') return next();
    const targetUserId = req.params.id || req.body.clientId || req.query.clientId || req.user.id;
    if (targetUserId !== req.user.id) return next(new ApiError(403, 'You can only access your own data'));
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { plannerOwnsClient, clientOwnsData };
