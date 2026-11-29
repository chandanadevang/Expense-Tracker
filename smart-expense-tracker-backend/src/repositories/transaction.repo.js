const prisma = require('../config/prisma');

class TransactionRepository {
  async findMany(userId, filters = {}, pagination = {}, sorting = {}) {
    const {
      categoryId,
      type,
      startDate,
      endDate,
      minAmount,
      maxAmount,
      search,
      paymentMethod,
      isRecurring
    } = filters;

    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const { sortBy = 'date', sortOrder = 'desc' } = sorting;

    const where = {
      userId,
      ...(categoryId && { categoryId }),
      ...(type && { type }),
      ...(paymentMethod && { paymentMethod }),
      ...(isRecurring !== undefined && { isRecurring }),
      ...((startDate || endDate) && {
        date: {
          ...(startDate && { gte: new Date(startDate) }),
          ...(endDate && { lte: new Date(endDate) })
        }
      }),
      ...((minAmount !== undefined || maxAmount !== undefined) && {
        amount: {
          ...(minAmount !== undefined && { gte: Number(minAmount) }),
          ...(maxAmount !== undefined && { lte: Number(maxAmount) })
        }
      }),
      ...(search && {
        OR: [
          { description: { contains: search, mode: 'insensitive' } },
          { merchant: { contains: search, mode: 'insensitive' } },
          { notes: { contains: search, mode: 'insensitive' } }
        ]
      })
    };

    const [total, transactions] = await Promise.all([
      prisma.transaction.count({ where }),
      prisma.transaction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              icon: true,
              color: true,
              type: true
            }
          },
          receipt: {
            select: {
              id: true,
              filename: true,
              originalName: true,
              status: true
            }
          }
        }
      })
    ]);

    return {
      transactions,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async findById(id, userId) {
    return prisma.transaction.findFirst({
      where: { id, userId },
      include: {
        category: true,
        receipt: true,
        recurringExpense: true
      }
    });
  }

  async create(data) {
    return prisma.transaction.create({
      data,
      include: {
        category: true,
        receipt: true
      }
    });
  }

  async update(id, userId, data) {
    return prisma.transaction.update({
      where: { id, userId },
      data,
      include: {
        category: true,
        receipt: true
      }
    });
  }

  async delete(id, userId) {
    return prisma.transaction.delete({
      where: { id, userId }
    });
  }

  async getRecent(userId, limit = 5) {
    return prisma.transaction.findMany({
      where: { userId },
      take: limit,
      orderBy: { date: 'desc' },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
            color: true
          }
        }
      }
    });
  }

  async getTransactionsByMerchant(userId, merchant) {
    return prisma.transaction.findMany({
      where: {
        userId,
        merchant: { equals: merchant, mode: 'insensitive' }
      },
      orderBy: { date: 'desc' }
    });
  }
}

module.exports = new TransactionRepository();
