const prisma = require('../config/prisma');

class UserBudgetRepository {
  /**
   * Find budget limit record for user
   */
  async findByUserId(userId) {
    return prisma.budget.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            currency: true
          }
        }
      }
    });
  }

  /**
   * Set or update user's monthly budget limit and threshold
   */
  async upsert(userId, { monthlyLimit, alertThreshold = 80 }) {
    return prisma.budget.upsert({
      where: { userId },
      update: {
        monthlyLimit,
        alertThreshold
      },
      create: {
        userId,
        monthlyLimit,
        alertThreshold
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            currency: true
          }
        }
      }
    });
  }

  /**
   * Update lastAlertMonth tracker (for spam prevention)
   */
  async updateLastAlertMonth(userId, lastAlertMonth) {
    return prisma.budget.update({
      where: { userId },
      data: { lastAlertMonth }
    });
  }
}

module.exports = new UserBudgetRepository();
