const cron = require('node-cron');
const recurringService = require('../services/recurring.service');
const logger = require('../utils/logger');

/**
 * Job: Scans for due recurring expenses and processes auto-pay / alerts daily at 00:01 AM
 */
function initRecurringDetectionJob() {
  // Run every day at 00:01 AM
  const task = cron.schedule('1 0 * * *', async () => {
    logger.info('⏰ [CRON JOB] Starting daily recurring expense check...');
    try {
      const processed = await recurringService.processDueRecurringExpenses();
      logger.info(`⏰ [CRON JOB] Processed ${processed.length} due recurring items.`);
    } catch (err) {
      logger.error('❌ [CRON JOB] Error during recurring expense processing:', err);
    }
  });

  logger.info('Scheduled recurring detection job (daily at 00:01 AM).');
  return task;
}

module.exports = {
  initRecurringDetectionJob
};
