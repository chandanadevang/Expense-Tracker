const transactionRepo = require('../repositories/transaction.repo');
const analyticsRepo = require('../repositories/analytics.repo');
const { getStartOfMonth, getEndOfMonth } = require('../utils/date');

class ReportService {
  /**
   * Generate comprehensive financial summary report
   */
  async generateSummaryReport(userId, startDate = null, endDate = null) {
    const start = startDate ? new Date(startDate) : getStartOfMonth(new Date());
    const end = endDate ? new Date(endDate) : getEndOfMonth(new Date());

    const [totals, categorySpending, topMerchants, { transactions }] = await Promise.all([
      analyticsRepo.getTotals(userId, start, end),
      analyticsRepo.getCategorySpending(userId, start, end),
      analyticsRepo.getTopMerchants(userId, start, end, 10),
      transactionRepo.findMany(
        userId,
        { startDate: start, endDate: end },
        { page: 1, limit: 1000 },
        { sortBy: 'date', sortOrder: 'desc' }
      )
    ]);

    return {
      timeframe: {
        startDate: start,
        endDate: end
      },
      summary: totals,
      categoryBreakdown: categorySpending,
      topMerchants,
      transactionsCount: transactions.length,
      generatedAt: new Date()
    };
  }

  /**
   * Export transactions as CSV string
   */
  async generateCsvReport(userId, startDate = null, endDate = null) {
    const start = startDate ? new Date(startDate) : getStartOfMonth(new Date());
    const end = endDate ? new Date(endDate) : getEndOfMonth(new Date());

    const { transactions } = await transactionRepo.findMany(
      userId,
      { startDate: start, endDate: end },
      { page: 1, limit: 10000 },
      { sortBy: 'date', sortOrder: 'desc' }
    );

    const headers = ['ID', 'Date', 'Type', 'Category', 'Amount', 'Merchant', 'Description', 'Payment Method', 'Tags'];
    const rows = transactions.map((t) => [
      `"${t.id}"`,
      `"${new Date(t.date).toISOString().split('T')[0]}"`,
      `"${t.type}"`,
      `"${t.category?.name || 'Uncategorized'}"`,
      Number(t.amount).toFixed(2),
      `"${(t.merchant || '').replace(/"/g, '""')}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      `"${t.paymentMethod || 'N/A'}"`,
      `"${(t.tags || []).join(', ')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    return csvContent;
  }
}

module.exports = new ReportService();
