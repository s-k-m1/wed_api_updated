const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { verifyAccessToken } = require('../utils/token');

function getBearer(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7);
}

async function attachUser(req, token) {
  const decoded = verifyAccessToken(token);
  const user = await prisma.user.findUnique({ where: { id: decoded.id } });
  if (!user || user.status !== 'ACTIVE') throw new ApiError(401, 'User is inactive or does not exist');
  const { password, otp, otpExpiry, ...safeUser } = user;
  req.user = safeUser;
}

async function protect(req, res, next) {
  try {
    const token = getBearer(req);
    if (!token) throw new ApiError(401, 'Authentication token is required');
    await attachUser(req, token);
    next();
  } catch (error) {
    next(error);
  }
}

async function optionalAuth(req, res, next) {
  try {
    const token = getBearer(req);
    if (token) await attachUser(req, token);
    next();
  } catch (error) {
    next();
  }
}

module.exports = { protect, optionalAuth };
