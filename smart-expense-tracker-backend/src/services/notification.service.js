const notificationRepo = require('../repositories/notification.repo');

class NotificationService {
  async getUserNotifications(userId) {
    const [notifications, unreadCount] = await Promise.all([
      notificationRepo.findAllForUser(userId),
      notificationRepo.getUnreadCount(userId)
    ]);

    return {
      unreadCount,
      notifications
    };
  }

  async markAsRead(id, userId) {
    return notificationRepo.markAsRead(id, userId);
  }

  async markAllAsRead(userId) {
    return notificationRepo.markAllAsRead(userId);
  }

  async createNotification(userId, title, message, type = 'SYSTEM', metadata = null) {
    return notificationRepo.create({
      userId,
      title,
      message,
      type,
      metadata
    });
  }

  async deleteNotification(id, userId) {
    return notificationRepo.delete(id, userId);
  }
}

module.exports = new NotificationService();
