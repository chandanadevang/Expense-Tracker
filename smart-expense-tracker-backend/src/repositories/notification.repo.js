const prisma = require('../config/prisma');

class NotificationRepository {
  async findAllForUser(userId, limit = 50) {
    return prisma.notification.findMany({
      where: { userId },
      take: limit,
      orderBy: { createdAt: 'desc' }
    });
  }

  async getUnreadCount(userId) {
    return prisma.notification.count({
      where: {
        userId,
        isRead: false
      }
    });
  }

  async create(data) {
    return prisma.notification.create({
      data
    });
  }

  async markAsRead(id, userId) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true }
    });
  }

  async markAllAsRead(userId) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true }
    });
  }

  async delete(id, userId) {
    return prisma.notification.deleteMany({
      where: { id, userId }
    });
  }
}

module.exports = new NotificationRepository();
