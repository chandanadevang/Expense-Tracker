const analyticsService = require('../services/analytics.service');
const budgetService = require('../services/budget.service');
const transactionRepo = require('../repositories/transaction.repo');
const recurringRepo = require('../repositories/recurring.repo');
const notificationRepo = require('../repositories/notification.repo');
const ApiResponse = require('../utils/apiResponse');

class DashboardController {
  async getDashboardData(req, res, next) {
    try {
      const userId = req.user.id;
      const today = new Date();

      const [
        summary,
        recentTransactions,
        budgets,
        recurring,
        unreadNotificationsCount
      ] = await Promise.all([
        analyticsService.getDashboardSummary(userId, today),
        transactionRepo.getRecent(userId, 5),
        budgetService.getUserBudgetsWithProgress(userId),
        recurringRepo.findAllForUser(userId),
        notificationRepo.getUnreadCount(userId)
      ]);

      const upcomingBills = recurring
        .filter((r) => r.isActive)
        .slice(0, 5);

      return ApiResponse.success(res, 'Dashboard data retrieved', {
        summary: summary.currentMonth,
        comparison: summary.comparison,
        categoryBreakdown: summary.categoryBreakdown,
        topMerchants: summary.topMerchants,
        recentTransactions,
        budgets,
        upcomingBills,
        unreadNotificationsCount
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new DashboardController();
