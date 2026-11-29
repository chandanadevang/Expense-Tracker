const prisma = require('../config/prisma');

class AnalyticsRepository {
  /**
   * Get category-wise spending aggregated by category name, color, and icon
   */
  async getCategorySpending(userId, startDate, endDate, type = 'EXPENSE') {
    const results = await prisma.transaction.groupBy({
      by: ['categoryId'],
      where: {
        userId,
        type,
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      _sum: {
        amount: true
      },
      _count: {
        id: true
      },
      orderBy: {
        _sum: {
          amount: 'desc'
        }
      }
    });

    // Populate category metadata
    const categoryIds = results.map((r) => r.categoryId);
    const categories = await prisma.category.findMany({
      where: { id: { in: categoryIds } },
      select: { id: true, name: true, color: true, icon: true }
    });

    const categoryMap = new Map(categories.map((c) => [c.id, c]));

    return results.map((item) => ({
      categoryId: item.categoryId,
      categoryName: categoryMap.get(item.categoryId)?.name || 'Unknown',
      color: categoryMap.get(item.categoryId)?.color || '#999999',
      icon: categoryMap.get(item.categoryId)?.icon || 'circle',
      totalAmount: Number(item._sum.amount || 0),
      count: item._count.id
    }));
  }

  /**
   * Aggregate monthly income and expense using PostgreSQL date_trunc
   */
  async getMonthlyTrends(userId, startDate, endDate) {
    try {
      const rows = await prisma.$queryRaw`
        SELECT 
          date_trunc('month', "date") AS month_date,
          "type",
          COALESCE(SUM("amount"), 0) AS total_amount,
          COUNT("id") AS count
        FROM "transactions"
        WHERE "userId" = ${userId}
          AND "date" >= ${startDate}
          AND "date" <= ${endDate}
        GROUP BY month_date, "type"
        ORDER BY month_date ASC;
      `;

      return rows.map((r) => ({
        month: r.month_date,
        type: r.type,
        totalAmount: Number(r.total_amount),
        count: Number(r.count)
      }));
    } catch (err) {
      // Fallback in case raw SQL or date_trunc encounters dialect variations
      const transactions = await prisma.transaction.findMany({
        where: {
          userId,
          date: { gte: startDate, lte: endDate }
        },
        select: { date: true, amount: true, type: true }
      });

      const map = {};
      for (const t of transactions) {
        const monthKey = `${t.date.getFullYear()}-${String(t.date.getMonth() + 1).padStart(2, '0')}-01`;
        const key = `${monthKey}_${t.type}`;
        if (!map[key]) {
          map[key] = { month: new Date(monthKey), type: t.type, totalAmount: 0, count: 0 };
        }
        map[key].totalAmount += Number(t.amount);
        map[key].count += 1;
      }
      return Object.values(map);
    }
  }

  /**
   * Aggregate daily spending using PostgreSQL date_trunc
   */
  async getDailyTrends(userId, startDate, endDate, type = 'EXPENSE') {
    try {
      const rows = await prisma.$queryRaw`
        SELECT 
          date_trunc('day', "date") AS day_date,
          COALESCE(SUM("amount"), 0) AS total_amount,
          COUNT("id") AS count
        FROM "transactions"
        WHERE "userId" = ${userId}
          AND "type"::text = ${type}
          AND "date" >= ${startDate}
          AND "date" <= ${endDate}
        GROUP BY day_date
        ORDER BY day_date ASC;
      `;

      return rows.map((r) => ({
        day: r.day_date,
        totalAmount: Number(r.total_amount),
        count: Number(r.count)
      }));
    } catch (err) {
      // Fallback in memory
      const transactions = await prisma.transaction.findMany({
        where: {
          userId,
          type,
          date: { gte: startDate, lte: endDate }
        },
        select: { date: true, amount: true }
      });

      const map = {};
      for (const t of transactions) {
        const dayKey = t.date.toISOString().split('T')[0];
        if (!map[dayKey]) {
          map[dayKey] = { day: new Date(dayKey), totalAmount: 0, count: 0 };
        }
        map[dayKey].totalAmount += Number(t.amount);
        map[dayKey].count += 1;
      }
      return Object.values(map);
    }
  }

  /**
   * Get total income, expenses, and transaction count for a user in a timeframe
   */
  async getTotals(userId, startDate, endDate) {
    const results = await prisma.transaction.groupBy({
      by: ['type'],
      where: {
        userId,
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      _sum: {
        amount: true
      },
      _count: {
        id: true
      }
    });

    let income = 0;
    let expense = 0;
    let count = 0;

    for (const r of results) {
      if (r.type === 'INCOME') income = Number(r._sum.amount || 0);
      if (r.type === 'EXPENSE') expense = Number(r._sum.amount || 0);
      count += r._count.id;
    }

    return {
      income,
      expense,
      savings: income - expense,
      count
    };
  }

  /**
   * Top merchants by total spend
   */
  async getTopMerchants(userId, startDate, endDate, limit = 5) {
    const results = await prisma.transaction.groupBy({
      by: ['merchant'],
      where: {
        userId,
        type: 'EXPENSE',
        merchant: { not: null },
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      _sum: {
        amount: true
      },
      _count: {
        id: true
      },
      orderBy: {
        _sum: {
          amount: 'desc'
        }
      },
      take: limit
    });

    return results
      .filter((r) => r.merchant)
      .map((r) => ({
        merchant: r.merchant,
        totalAmount: Number(r._sum.amount || 0),
        count: r._count.id
      }));
  }

  /**
   * Get total spent in a specific category for a given date window
   */
  async getCategorySpendTotal(userId, categoryId, startDate, endDate) {
    const result = await prisma.transaction.aggregate({
      where: {
        userId,
        categoryId,
        type: 'EXPENSE',
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      _sum: {
        amount: true
      }
    });

    return Number(result._sum.amount || 0);
  }

  /**
   * Get overall expense total for a date window
   */
  async getOverallSpendTotal(userId, startDate, endDate) {
    const result = await prisma.transaction.aggregate({
      where: {
        userId,
        type: 'EXPENSE',
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      _sum: {
        amount: true
      }
    });

    return Number(result._sum.amount || 0);
  }
}

module.exports = new AnalyticsRepository();
