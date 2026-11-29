const app = require('./src/app');
const env = require('./src/config/env');
const prisma = require('./src/config/prisma');
const logger = require('./src/utils/logger');
const { initRecurringDetectionJob } = require('./src/jobs/recurringDetection.job');
const { initBudgetCheckJob } = require('./src/jobs/budgetCheck.job');

const PORT = env.PORT || 5000;

async function startServer() {
  try {
    // Verify database connection
    logger.info('Connecting to database via Prisma...');
    await prisma.$connect();
    logger.info('✅ Successfully connected to database.');

    // Initialize scheduled cron jobs
    initRecurringDetectionJob();
    initBudgetCheckJob();

    // Start Express server
    const server = app.listen(PORT, () => {
      logger.info(`🚀 Smart Expense Tracker Backend running on port ${PORT} [${env.NODE_ENV}]`);
      logger.info(`🔗 Health check available at http://localhost:${PORT}/health`);
      logger.info(`🔗 API endpoints available at http://localhost:${PORT}/api/v1`);
    });

    // Graceful shutdown handling
    const shutdown = async (signal) => {
      logger.info(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        logger.info('HTTP server closed.');
        await prisma.$disconnect();
        logger.info('Database disconnected.');
        process.exit(0);
      });

      // Force exit if shutdown takes too long
      setTimeout(() => {
        logger.error('Forceful shutdown after timeout.');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();
