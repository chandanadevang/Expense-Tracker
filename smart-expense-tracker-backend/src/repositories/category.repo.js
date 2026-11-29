const prisma = require('../config/prisma');

class CategoryRepository {
  async findAllForUser(userId) {
    return prisma.category.findMany({
      where: {
        OR: [
          { isDefault: true },
          { userId }
        ]
      },
      orderBy: { name: 'asc' }
    });
  }

  async findById(id) {
    return prisma.category.findUnique({
      where: { id }
    });
  }

  async findByName(name, userId = null) {
    return prisma.category.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        OR: [
          { isDefault: true },
          ...(userId ? [{ userId }] : [])
        ]
      }
    });
  }

  async create(data) {
    return prisma.category.create({
      data
    });
  }

  async update(id, userId, data) {
    return prisma.category.update({
      where: { id, userId },
      data
    });
  }

  async delete(id, userId) {
    return prisma.category.delete({
      where: { id, userId }
    });
  }

  async getAllDefaultCategories() {
    return prisma.category.findMany({
      where: { isDefault: true }
    });
  }
}

module.exports = new CategoryRepository();
