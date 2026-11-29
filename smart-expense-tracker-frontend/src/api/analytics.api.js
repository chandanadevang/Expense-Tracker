import axiosClient from './axiosClient';

export const analyticsApi = {
  getDashboardData: () => axiosClient.get('/dashboard'),
  getMonthlyTrends: (months = 6) => axiosClient.get('/analytics/monthly-trends', { params: { months } }),
  getDailyTrends: (params = {}) => axiosClient.get('/analytics/daily-trends', { params }),
  getCategoryBreakdown: (params = {}) => axiosClient.get('/analytics/categories', { params }),
  getRecommendations: () => axiosClient.get('/analytics/recommendations')
};
