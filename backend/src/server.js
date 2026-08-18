const app = require('./app');
const env = require('./config/env');
const prisma = require('./config/prisma');
const logger = require('./utils/logger');

let server;

server = app.listen(env.port, () => {
  logger.info(`Wedding Planner API running on port ${env.port}`);
  logger.info(`Environment: ${env.nodeEnv}`);
});

async function shutdown(signal) {
  try {
    logger.info(`${signal} received. Closing server...`);

    if (server) {
      server.close(async () => {
        logger.info("HTTP server closed.");

        try {
          await prisma.$disconnect();
          logger.info("Prisma disconnected.");
        } catch (err) {
          logger.error("Error disconnecting Prisma", err);
        }

        process.exit(0);
      });
    }
  } catch (err) {
    logger.error("Shutdown error", err);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Promise Rejection:', reason);
  shutdown('UNHANDLED_REJECTION');
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  shutdown('UNCAUGHT_EXCEPTION');
});