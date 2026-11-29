import React, { useState, useEffect } from 'react';
import Button from '../common/Button';
import axiosClient from '../../api/axiosClient';

export default function BudgetForm({
  initialData = null,
  onSubmit,
  onCancel,
  isLoading = false
}) {
  const [formData, setFormData] = useState({
    categoryId: '',
    amount: '',
    period: 'MONTHLY',
    alertThreshold: 0.8
  });
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await axiosClient.get('/categories');
        setCategories((res.data || []).filter((c) => c.type === 'EXPENSE'));
      } catch (_) {}
    };
    loadCategories();

    if (initialData) {
      setFormData({
        categoryId: initialData.categoryId || '',
        amount: initialData.amount || '',
        period: initialData.period || 'MONTHLY',
        alertThreshold: initialData.alertThreshold || 0.8
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount),
      alertThreshold: parseFloat(formData.alertThreshold),
      categoryId: formData.categoryId || null
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Category</label>
        <select
          name="categoryId"
          className="form-select"
          value={formData.categoryId}
          onChange={handleChange}
        >
          <option value="">Overall Monthly Budget (All Categories)</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid-cols-2">
        <div className="form-group">
          <label className="form-label">Limit Amount ($) *</label>
          <input
            type="number"
            step="0.01"
            required
            name="amount"
            className="form-input"
            placeholder="e.g. 500.00"
            value={formData.amount}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Period</label>
          <select
            name="period"
            className="form-select"
            value={formData.period}
            onChange={handleChange}
          >
            <option value="MONTHLY">Monthly</option>
            <option value="WEEKLY">Weekly</option>
            <option value="YEARLY">Yearly</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">
          Alert Threshold: {Math.round(formData.alertThreshold * 100)}%
        </label>
        <input
          type="range"
          min="0.5"
          max="0.95"
          step="0.05"
          name="alertThreshold"
          className="form-input"
          style={{ padding: 0 }}
          value={formData.alertThreshold}
          onChange={handleChange}
        />
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          We will notify you once spending hits this threshold.
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button variant="secondary" onClick={onCancel} type="button">
          Cancel
        </Button>
        <Button variant="primary" type="submit" isLoading={isLoading}>
          {initialData ? 'Update Budget' : 'Set Budget'}
        </Button>
      </div>
    </form>
  );
}
