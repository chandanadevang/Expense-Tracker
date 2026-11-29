import axiosClient from './axiosClient';

export const recurringApi = {
  getAll: () => axiosClient.get('/recurring'),
  getById: (id) => axiosClient.get(`/recurring/${id}`),
  create: (data) => axiosClient.post('/recurring', data),
  update: (id, data) => axiosClient.put(`/recurring/${id}`, data),
  delete: (id) => axiosClient.delete(`/recurring/${id}`),
  detectCandidates: () => axiosClient.get('/recurring/detect'),
  processDue: () => axiosClient.post('/recurring/process-due')
};
