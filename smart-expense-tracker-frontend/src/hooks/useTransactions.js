import { useState, useEffect, useCallback } from 'react';
import { transactionApi } from '../api/transaction.api';

export function useTransactions(initialFilters = {}) {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(initialFilters);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await transactionApi.getAll({
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      });
      setTransactions(res.data || []);
      if (res.pagination) {
        setPagination(res.pagination);
      }
    } catch (err) {
      setError(err.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const updateFilters = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const setPage = (page) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  const createTransaction = async (data) => {
    const res = await transactionApi.create(data);
    fetchTransactions();
    return res.data;
  };

  const updateTransaction = async (id, data) => {
    const res = await transactionApi.update(id, data);
    fetchTransactions();
    return res.data;
  };

  const deleteTransaction = async (id) => {
    await transactionApi.delete(id);
    fetchTransactions();
  };

  return {
    transactions,
    pagination,
    loading,
    error,
    filters,
    updateFilters,
    setPage,
    refetch: fetchTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction
  };
}
