import { useState, useEffect, useCallback } from 'react';
import { budgetApi } from '../api/budget.api';

export function useBudgets() {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchBudgets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await budgetApi.getAll();
      setBudgets(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load budgets');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const createBudget = async (data) => {
    const res = await budgetApi.create(data);
    fetchBudgets();
    return res.data;
  };

  const updateBudget = async (id, data) => {
    const res = await budgetApi.update(id, data);
    fetchBudgets();
    return res.data;
  };

  const deleteBudget = async (id) => {
    await budgetApi.delete(id);
    fetchBudgets();
  };

  return {
    budgets,
    loading,
    error,
    refetch: fetchBudgets,
    createBudget,
    updateBudget,
    deleteBudget
  };
}
