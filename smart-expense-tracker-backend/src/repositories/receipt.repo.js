const prisma = require('../config/prisma');

class ReceiptRepository {
  async findAllForUser(userId, pagination = {}) {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const [total, receipts] = await Promise.all([
      prisma.receipt.count({ where: { userId } }),
      prisma.receipt.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          transaction: {
            select: {
              id: true,
              amount: true,
              description: true,
              date: true
            }
          }
        }
      })
    ]);

    return {
      receipts,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async findById(id, userId) {
    return prisma.receipt.findFirst({
      where: { id, userId },
      include: {
        transaction: {
          include: {
            category: true
          }
        }
      }
    });
  }

  async create(data) {
    return prisma.receipt.create({
      data
    });
  }

  async update(id, userId, data) {
    return prisma.receipt.update({
      where: { id, userId },
      data
    });
  }

  async delete(id, userId) {
    return prisma.receipt.delete({
      where: { id, userId }
    });
  }
}

module.exports = new ReceiptRepository();
