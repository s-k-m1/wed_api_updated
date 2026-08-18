const { Prisma } = require('@prisma/client');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const env = require('../config/env');

function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      statusCode = 409;
      message = `Unique constraint failed on ${err.meta?.target?.join(', ') || 'field'}`;
    } else if (err.code === 'P2025') {
      statusCode = 404;
      message = 'Record not found';
    } else if (err.code === 'P2003') {
      statusCode = 400;
      message = 'Foreign key constraint failed. Check related record IDs.';
    } else {
      statusCode = 400;
      details = { code: err.code, meta: err.meta };
    }
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired token';
  }

  logger.error(`${req.method} ${req.originalUrl}`, message, env.nodeEnv === 'development' ? err.stack : '');
  return res.status(statusCode).json({
    success: false,
    message,
    details,
    stack: env.nodeEnv === 'development' ? err.stack : undefined,
  });
}

module.exports = { notFound, errorHandler };
