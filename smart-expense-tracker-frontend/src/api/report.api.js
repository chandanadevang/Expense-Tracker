import axiosClient from './axiosClient';

export const reportApi = {
  getSummary: (params = {}) => axiosClient.get('/reports/summary', { params }),
  exportCsv: async (params = {}) => {
    const token = localStorage.getItem('token');
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
    const query = new URLSearchParams(params).toString();
    const url = `${baseURL}/reports/export-csv?${query}`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to download CSV export');
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `expense-report-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
  }
};
