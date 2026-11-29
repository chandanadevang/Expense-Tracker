import axiosClient from './axiosClient';

export const receiptApi = {
  upload: (formData) =>
    axiosClient.post('/receipts/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }),
  getAll: (params = {}) => axiosClient.get('/receipts', { params }),
  getById: (id) => axiosClient.get(`/receipts/${id}`),
  delete: (id) => axiosClient.delete(`/receipts/${id}`)
};
