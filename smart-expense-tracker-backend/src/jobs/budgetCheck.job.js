const cron = require('node-cron');
const budgetService = require('../services/budget.service');
const logger = require('../utils/logger');

/**
 * Job: Evaluates all user budgets against spend thresholds daily at 08:00 AM
 */
function initBudgetCheckJob() {
  // Run every day at 08:00 AM
  const task = cron.schedule('0 8 * * *', async () => {
    logger.info('⏰ [CRON JOB] Starting daily budget evaluation check...');
    try {
      const alerts = await budgetService.checkBudgetsAndNotify();
      logger.info(`⏰ [CRON JOB] Generated ${alerts.length} budget warning notifications.`);
    } catch (err) {
      logger.error('❌ [CRON JOB] Error during budget evaluation job:', err);
    }
  });

  logger.info('Scheduled budget check job (daily at 08:00 AM).');
  return task;
}

module.exports = {
  initBudgetCheckJob
};
