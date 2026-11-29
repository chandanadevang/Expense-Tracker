import axiosClient from './axiosClient';

export const notificationApi = {
  getAll: () => axiosClient.get('/notifications'),
  markAsRead: (id) => axiosClient.patch(`/notifications/${id}/read`),
  markAllAsRead: () => axiosClient.patch('/notifications/read-all'),
  delete: (id) => axiosClient.delete(`/notifications/${id}`)
};
