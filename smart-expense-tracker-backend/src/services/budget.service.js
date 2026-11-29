const budgetRepo = require('../repositories/budget.repo');
const analyticsRepo = require('../repositories/analytics.repo');
const notificationRepo = require('../repositories/notification.repo');
const { getStartOfMonth, getEndOfMonth, getStartOfWeek, getEndOfWeek, getStartOfYear, getEndOfYear } = require('../utils/date');
const logger = require('../utils/logger');

class BudgetService {
  /**
   * Determine date boundaries based on budget period
   */
  getPeriodRange(period, baseDate = new Date()) {
    switch (period) {
      case 'WEEKLY':
        return { start: getStartOfWeek(baseDate), end: getEndOfWeek(baseDate) };
      case 'YEARLY':
        return { start: getStartOfYear(baseDate), end: getEndOfYear(baseDate) };
      case 'MONTHLY':
      default:
        return { start: getStartOfMonth(baseDate), end: getEndOfMonth(baseDate) };
    }
  }

  /**
   * Calculate spending status for a single budget
   */
  async calculateBudgetProgress(budget, baseDate = new Date()) {
    const { start, end } = this.getPeriodRange(budget.period, baseDate);

    // Use explicit dates if they extend beyond the default period
    const effectiveStartRaw = budget.startDate > start ? budget.startDate : start;
    const effectiveEndRaw = budget.endDate && budget.endDate < end ? budget.endDate : end;

    // Normalize to UTC start‑of‑day / end‑of‑day for consistent aggregation
    const effectiveStart = new Date(effectiveStartRaw);
    effectiveStart.setUTCHours(0, 0, 0, 0);
    const effectiveEnd = new Date(effectiveEndRaw);
    effectiveEnd.setUTCHours(23, 59, 59, 999);

    let spent = 0;
    if (budget.categoryId) {
      spent = await analyticsRepo.getCategorySpendTotal(budget.userId, budget.categoryId, effectiveStart, effectiveEnd);
    } else {
      spent = await analyticsRepo.getOverallSpendTotal(budget.userId, effectiveStart, effectiveEnd);
    }

    const budgetAmount = Number(budget.amount);
    const percentage = budgetAmount > 0 ? (spent / budgetAmount) * 100 : 0;
    const remaining = Math.max(0, budgetAmount - spent);
    const isExceeded = spent > budgetAmount;
    const isWarning = !isExceeded && percentage >= (budget.alertThreshold * 100);

    let status = 'HEALTHY';
    if (isExceeded) status = 'EXCEEDED';
    else if (isWarning) status = 'WARNING';

    return {
      ...budget,
      spent: Number(spent.toFixed(2)),
      remaining: Number(remaining.toFixed(2)),
      percentage: Number(percentage.toFixed(1)),
      status,
      periodStart: effectiveStart,
      periodEnd: effectiveEnd
    };
  }

  /**
   * Get all budgets for a user with live progress calculation
   */
  async getUserBudgetsWithProgress(userId) {
    const budgets = await budgetRepo.findAllForUser(userId);
    return Promise.all(budgets.map((b) => this.calculateBudgetProgress(b)));
  }

  /**
   * Check all active budgets across the system or for a user and fire notifications if thresholds crossed
   */
  async checkBudgetsAndNotify(userId = null) {
    logger.info(`Running budget threshold evaluation... ${userId ? `for user ${userId}` : 'for all users'}`);

    const activeBudgets = userId
      ? await budgetRepo.findActiveBudgets(userId)
      : await budgetRepo.findActiveBudgets(); // all users if no filter

    const alertsCreated = [];

    for (const budget of activeBudgets) {
      const progress = await this.calculateBudgetProgress(budget);
      // Log detailed spend info for each budget check
      logger.info(`[BudgetCheck] User ${budget.userId} | Budget ${budget.id || 'N/A'} | Category: ${budget.category?.name || 'Overall'} | Limit: ${budget.amount} | Spent: ${progress.spent} | Pct: ${progress.percentage}% | Status: ${progress.status}`);

      // Process alerts with robust handling
      try {
        const existingNotifications = await notificationRepo.findAllForUser(budget.userId, 100);
        const now = new Date();
        const alreadyNotifiedThisMonth = existingNotifications.some((n) => {
          const isSameType = n.type === 'BUDGET_ALERT';
          const notifDate = new Date(n.createdAt);
          const sameMonth = notifDate.getFullYear() === now.getFullYear() && notifDate.getMonth() === now.getMonth();
          const isSameBudget = n.metadata && n.metadata.budgetId === budget.id;
          return isSameType && sameMonth && isSameBudget;
        });

        if (!alreadyNotifiedThisMonth) {
          const categoryName = budget.category?.name || 'Overall';
          const title = progress.status === 'EXCEEDED'
            ? `Budget Exceeded: ${categoryName}`
            : `Budget Warning: ${categoryName}`;
          const message = progress.status === 'EXCEEDED'
            ? `You have exceeded your ${categoryName} budget of $${budget.amount} (Spent: $${progress.spent}).`
            : `You have reached ${progress.percentage}% of your ${categoryName} budget of $${budget.amount} (Spent: $${progress.spent}).`;

          const notification = await notificationRepo.create({
            userId: budget.userId,
            title,
            message,
            type: 'BUDGET_ALERT',
            metadata: {
              budgetId: budget.id,
              percentage: progress.percentage,
              spent: progress.spent,
              amount: Number(budget.amount),
              status: progress.status
            }
          });
          alertsCreated.push(notification);
          logger.info(`Budget alert sent (${progress.status}) for budget ${budget.id}`);
        } else {
          logger.info(`Budget alert already sent this month for budget ${budget.id}`);
        }
      } catch (err) {
        logger.error(`Error during budget alert processing for budget ${budget.id}: ${err.stack}`);
      }
    }

    return alertsCreated;
  }
}

module.exports = new BudgetService();
