import axiosClient from './axiosClient';

export const transactionApi = {
  getAll: (params = {}) => axiosClient.get('/transactions', { params }),
  getById: (id) => axiosClient.get(`/transactions/${id}`),
  create: (data) => axiosClient.post('/transactions', data),
  update: (id, data) => axiosClient.put(`/transactions/${id}`, data),
  delete: (id) => axiosClient.delete(`/transactions/${id}`)
};
