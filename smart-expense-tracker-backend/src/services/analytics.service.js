const analyticsRepo = require('../repositories/analytics.repo');
const { getStartOfMonth, getEndOfMonth, getPreviousMonthRange } = require('../utils/date');

class AnalyticsService {
  /**
   * Complete overview dashboard analytics
   */
  async getDashboardSummary(userId, monthDate = new Date()) {
    const currentStart = getStartOfMonth(monthDate);
    const currentEnd = getEndOfMonth(monthDate);
    const { start: prevStart, end: prevEnd } = getPreviousMonthRange(monthDate);

    // Current month totals and previous month totals in parallel
    const [currentTotals, prevTotals, categorySpending, topMerchants] = await Promise.all([
      analyticsRepo.getTotals(userId, currentStart, currentEnd),
      analyticsRepo.getTotals(userId, prevStart, prevEnd),
      analyticsRepo.getCategorySpending(userId, currentStart, currentEnd, 'EXPENSE'),
      analyticsRepo.getTopMerchants(userId, currentStart, currentEnd, 5)
    ]);

    // Calculate percentage changes
    const expenseChangePct = prevTotals.expense > 0
      ? Number((((currentTotals.expense - prevTotals.expense) / prevTotals.expense) * 100).toFixed(1))
      : 0;

    const incomeChangePct = prevTotals.income > 0
      ? Number((((currentTotals.income - prevTotals.income) / prevTotals.income) * 100).toFixed(1))
      : 0;

    const savingsRate = currentTotals.income > 0
      ? Number(((currentTotals.savings / currentTotals.income) * 100).toFixed(1))
      : 0;

    // Add category spend percentage
    const categoryBreakdown = categorySpending.map((cat) => ({
      ...cat,
      percentage: currentTotals.expense > 0
        ? Number(((cat.totalAmount / currentTotals.expense) * 100).toFixed(1))
        : 0
    }));

    return {
      period: {
        start: currentStart,
        end: currentEnd
      },
      currentMonth: {
        income: currentTotals.income,
        expense: currentTotals.expense,
        savings: currentTotals.savings,
        savingsRate,
        transactionCount: currentTotals.count
      },
      comparison: {
        expenseChangePct,
        incomeChangePct,
        previousMonthExpense: prevTotals.expense,
        previousMonthIncome: prevTotals.income
      },
      categoryBreakdown,
      topMerchants
    };
  }

  /**
   * Monthly trend charts (last 6 or 12 months) using date_trunc
   */
  async getMonthlyTrends(userId, monthsBack = 6) {
    const endDate = getEndOfMonth(new Date());
    const startDate = new Date(endDate);
    startDate.setMonth(startDate.getMonth() - monthsBack + 1);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    const trends = await analyticsRepo.getMonthlyTrends(userId, startDate, endDate);
    return trends;
  }

  /**
   * Daily spending trends for a given month or custom period using date_trunc
   */
  async getDailySpendingTrends(userId, startDate = null, endDate = null) {
    const start = startDate ? new Date(startDate) : getStartOfMonth(new Date());
    const end = endDate ? new Date(endDate) : getEndOfMonth(new Date());

    return analyticsRepo.getDailyTrends(userId, start, end, 'EXPENSE');
  }

  /**
   * Category spending breakdown
   */
  async getCategoryBreakdown(userId, startDate = null, endDate = null, type = 'EXPENSE') {
    const start = startDate ? new Date(startDate) : getStartOfMonth(new Date());
    const end = endDate ? new Date(endDate) : getEndOfMonth(new Date());

    const categories = await analyticsRepo.getCategorySpending(userId, start, end, type);
    const totals = await analyticsRepo.getTotals(userId, start, end);
    const totalRef = type === 'EXPENSE' ? totals.expense : totals.income;

    return categories.map((cat) => ({
      ...cat,
      percentage: totalRef > 0 ? Number(((cat.totalAmount / totalRef) * 100).toFixed(1)) : 0
    }));
  }
}

module.exports = new AnalyticsService();
