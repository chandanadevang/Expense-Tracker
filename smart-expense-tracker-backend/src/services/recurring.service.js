const recurringRepo = require('../repositories/recurring.repo');
const transactionRepo = require('../repositories/transaction.repo');
const notificationRepo = require('../repositories/notification.repo');
const logger = require('../utils/logger');

class RecurringService {
  /**
   * Scan user's transaction history to detect recurring payments
   */
  async detectRecurringExpenses(userId) {
    logger.info(`Analyzing recurring expense candidates for user: ${userId}`);

    // Fetch user's expense transactions
    const { transactions } = await transactionRepo.findMany(
      userId,
      { type: 'EXPENSE' },
      { page: 1, limit: 200 },
      { sortBy: 'date', sortOrder: 'desc' }
    );

    // Group transactions by merchant
    const merchantMap = {};
    for (const t of transactions) {
      if (!t.merchant) continue;
      const key = t.merchant.trim().toLowerCase();
      if (!merchantMap[key]) {
        merchantMap[key] = [];
      }
      merchantMap[key].push(t);
    }

    const detected = [];

    for (const [merchantKey, list] of Object.entries(merchantMap)) {
      if (list.length < 2) continue; // Need at least 2 occurrences

      // Sort chronological ascending
      list.sort((a, b) => new Date(a.date) - new Date(b.date));

      // Check time differences between sequential charges
      const intervals = [];
      for (let i = 1; i < list.length; i++) {
        const diffDays = Math.round(
          (new Date(list[i].date) - new Date(list[i - 1].date)) / (1000 * 60 * 60 * 24)
        );
        intervals.push(diffDays);
      }

      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      let frequency = null;

      if (avgInterval >= 6 && avgInterval <= 8) {
        frequency = 'WEEKLY';
      } else if (avgInterval >= 13 && avgInterval <= 16) {
        frequency = 'BIWEEKLY';
      } else if (avgInterval >= 26 && avgInterval <= 33) {
        frequency = 'MONTHLY';
      } else if (avgInterval >= 350 && avgInterval <= 380) {
        frequency = 'YEARLY';
      }

      if (frequency) {
        const latest = list[list.length - 1];
        const nextDueDate = new Date(latest.date);

        if (frequency === 'WEEKLY') nextDueDate.setDate(nextDueDate.getDate() + 7);
        else if (frequency === 'BIWEEKLY') nextDueDate.setDate(nextDueDate.getDate() + 14);
        else if (frequency === 'MONTHLY') nextDueDate.setMonth(nextDueDate.getMonth() + 1);
        else if (frequency === 'YEARLY') nextDueDate.setFullYear(nextDueDate.getFullYear() + 1);

        detected.push({
          merchant: latest.merchant,
          amount: Number(latest.amount),
          categoryId: latest.categoryId,
          frequency,
          lastDetectedDate: latest.date,
          nextDueDate,
          occurrences: list.length
        });
      }
    }

    return detected;
  }

  /**
   * Process due recurring payments: create notifications or auto-add transactions
   */
  async processDueRecurringExpenses() {
    const today = new Date();
    // Look for expenses due within next 3 days
    const upcomingThreshold = new Date();
    upcomingThreshold.setDate(today.getDate() + 3);

    const dueExpenses = await recurringRepo.findDueExpenses(upcomingThreshold);
    logger.info(`Found ${dueExpenses.length} recurring expenses due soon.`);

    for (const item of dueExpenses) {
      if (item.autoAdd && item.nextDueDate <= today) {
        // Automatically create transaction
        await transactionRepo.create({
          userId: item.userId,
          categoryId: item.categoryId,
          amount: item.amount,
          type: 'EXPENSE',
          description: `Auto-recorded recurring: ${item.merchant}`,
          merchant: item.merchant,
          date: new Date(),
          isRecurring: true,
          recurringExpenseId: item.id
        });

        // Compute next due date
        const next = new Date(item.nextDueDate);
        if (item.frequency === 'WEEKLY') next.setDate(next.getDate() + 7);
        else if (item.frequency === 'BIWEEKLY') next.setDate(next.getDate() + 14);
        else if (item.frequency === 'MONTHLY') next.setMonth(next.getMonth() + 1);
        else if (item.frequency === 'YEARLY') next.setFullYear(next.getFullYear() + 1);

        await recurringRepo.update(item.id, item.userId, {
          nextDueDate: next,
          lastDetectedDate: new Date()
        });

        await notificationRepo.create({
          userId: item.userId,
          title: `Auto-Charged: ${item.merchant}`,
          message: `Your recurring payment of $${item.amount} for ${item.merchant} was automatically logged.`,
          type: 'RECURRING_DUE',
          metadata: { recurringExpenseId: item.id, amount: Number(item.amount) }
        });
      } else {
        // Notify user about upcoming payment
        const daysLeft = Math.ceil((new Date(item.nextDueDate) - today) / (1000 * 60 * 60 * 24));
        const dueText = daysLeft <= 0 ? 'is due today' : `is due in ${daysLeft} day${daysLeft > 1 ? 's' : ''}`;

        await notificationRepo.create({
          userId: item.userId,
          title: `Upcoming Bill: ${item.merchant}`,
          message: `Your ${item.frequency.toLowerCase()} payment of $${item.amount} for ${item.merchant} ${dueText}.`,
          type: 'RECURRING_DUE',
          metadata: { recurringExpenseId: item.id, nextDueDate: item.nextDueDate }
        });
      }
    }

    return dueExpenses;
  }
}

module.exports = new RecurringService();
