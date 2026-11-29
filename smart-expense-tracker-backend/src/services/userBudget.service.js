const budgetService = require('./budget.service');
const logger = require('../utils/logger');

/**
 * Legacy UserBudgetService – kept for backward compatibility.
 * All budget alert logic now lives in BudgetService (which works with the `budgets`
 * table). This wrapper simply forwards the alert check and logs detailed info
 * for each active budget.
 */
class UserBudgetService {
  /**
   * Check budgets for a given user and fire alerts if thresholds are crossed.
   * Delegates to BudgetService.checkBudgetsAndNotify and logs the progress of
   * each active budget.
   */
  async checkAndSendBudgetAlert(userId) {
    try {
      // Run the main budget evaluation (creates notifications & emails as needed)
      const alerts = await budgetService.checkBudgetsAndNotify(userId);

      // Log detailed spend info for debugging / observability
      const budgets = await budgetService.getUserBudgetsWithProgress(userId);
      budgets.forEach((b) => {
        logger.info(
          `[BudgetCheck] User ${userId} | Budget ${b.id || 'N/A'} | ` +
          `Category: ${b.category?.name || 'Overall'} | ` +
          `Limit: ${b.amount} | Spent: ${b.spent} | ` +
          `Pct: ${b.percentage}% | Status: ${b.status}`
        );
      });

      return alerts;
    } catch (error) {
      logger.error(`Error in checkAndSendBudgetAlert for user ${userId}:`, error.message);
      return null;
    }
  }

  // Compatibility stub – old UI may call this, but budgets are now managed via BudgetService.
  async getBudgetStatus() {
    return null;
  }
}

module.exports = new UserBudgetService();
