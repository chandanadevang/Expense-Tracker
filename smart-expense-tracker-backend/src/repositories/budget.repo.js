const prisma = require('../config/prisma');

class BudgetRepository {
  async findAllForUser(userId) {
    return prisma.categoryBudget.findMany({
      where: { userId },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
            color: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findById(id, userId) {
    return prisma.categoryBudget.findFirst({
      where: { id, userId },
      include: {
        category: true
      }
    });
  }

  async findActiveBudgets(userId, currentDate = new Date()) {
    return prisma.categoryBudget.findMany({
      where: {
        userId,
        startDate: { lte: currentDate },
        OR: [
          { endDate: null },
          { endDate: { gte: currentDate } }
        ]
      },
      include: {
        category: true
      }
    });
  }

  async findByCategoryAndPeriod(userId, categoryId, period, date = new Date()) {
    return prisma.categoryBudget.findFirst({
      where: {
        userId,
        categoryId: categoryId || null,
        period,
        startDate: { lte: date },
        OR: [
          { endDate: null },
          { endDate: { gte: date } }
        ]
      }
    });
  }

  async create(data) {
    return prisma.categoryBudget.create({
      data,
      include: {
        category: true
      }
    });
  }

  async update(id, userId, data) {
    return prisma.categoryBudget.update({
      where: { id, userId },
      data,
      include: {
        category: true
      }
    });
  }

  async delete(id, userId) {
    return prisma.categoryBudget.delete({
      where: { id, userId }
    });
  }
}

module.exports = new BudgetRepository();
