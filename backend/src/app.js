const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const env = require('./config/env');
const routes = require('./routes');
const sanitize = require('./middleware/sanitize.middleware');
const { notFound, errorHandler } = require('./middleware/error.middleware');

const app = express();

/**
 * Security Middlewares
 */
app.use(helmet({ crossOriginResourcePolicy: false }));

/**
 * CORS (safe fallback added)
 */
const allowedOrigins = env.clientUrl
  ? env.clientUrl.split(',').map(url => url.trim())
  : '*';

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

/**
 * Performance Middlewares
 */
app.use(compression());
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

/**
 * Body Parsers
 */
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

/**
 * Custom Sanitization Middleware
 */
app.use(sanitize);

/**
 * Rate Limiters
 * Public (landing) endpoints get a generous allowance, everything else is
 * protected by a tighter general limiter.
 */
const PUBLIC_PATH = /^\/(?:public-info\/|venues\/public|vendors\/public|weddings\/public)/;

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false
});

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 2000,
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api/v1', (req, res, next) => {
  const limiter = PUBLIC_PATH.test(req.path) ? publicLimiter : generalLimiter;
  limiter(req, res, next);
});

/**
 * Static Files
 */
app.use('/uploads', express.static(path.join(process.cwd(), env.uploadDir)));

/**
 * ---------------------------
 * ROUTES
 * ---------------------------
 */

/**
 * Root route (FIX FOR YOUR ERROR)
 */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Wedding Planner API is running'
  });
});

/**
 * Health check route
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is healthy'
  });
});

/**
 * API Routes
 */
app.use('/api/v1', routes);

/**
 * Error Handling (must be last)
 */
app.use(notFound);
app.use(errorHandler);

module.exports = app;