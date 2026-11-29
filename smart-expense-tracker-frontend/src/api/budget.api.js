import axiosClient from './axiosClient';

export const budgetApi = {
  getAll: () => axiosClient.get('/budgets'),
  getById: (id) => axiosClient.get(`/budgets/${id}`),
  create: (data) => axiosClient.post('/budgets', data),
  update: (id, data) => axiosClient.put(`/budgets/${id}`, data),
  delete: (id) => axiosClient.delete(`/budgets/${id}`),
  checkThresholds: () => axiosClient.get('/budgets/check')
};
