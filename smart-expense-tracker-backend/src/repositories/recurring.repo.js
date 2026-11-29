const prisma = require('../config/prisma');

class RecurringRepository {
  async findAllForUser(userId) {
    return prisma.recurringExpense.findMany({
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
      orderBy: { nextDueDate: 'asc' }
    });
  }

  async findById(id, userId) {
    return prisma.recurringExpense.findFirst({
      where: { id, userId },
      include: {
        category: true,
        transactions: {
          take: 5,
          orderBy: { date: 'desc' }
        }
      }
    });
  }

  async findDueExpenses(beforeDate = new Date()) {
    return prisma.recurringExpense.findMany({
      where: {
        isActive: true,
        nextDueDate: { lte: beforeDate }
      },
      include: {
        user: true,
        category: true
      }
    });
  }

  async create(data) {
    return prisma.recurringExpense.create({
      data,
      include: {
        category: true
      }
    });
  }

  async update(id, userId, data) {
    return prisma.recurringExpense.update({
      where: { id, userId },
      data,
      include: {
        category: true
      }
    });
  }

  async delete(id, userId) {
    return prisma.recurringExpense.delete({
      where: { id, userId }
    });
  }
}

module.exports = new RecurringRepository();
