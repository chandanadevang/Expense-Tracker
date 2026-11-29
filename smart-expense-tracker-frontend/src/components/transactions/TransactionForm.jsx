import React, { useState, useEffect } from 'react';
import Button from '../common/Button';
import { PAYMENT_METHODS } from '../../utils/constants';
import axiosClient from '../../api/axiosClient';

export default function TransactionForm({
  initialData = null,
  onSubmit,
  onCancel,
  isLoading = false
}) {
  const [formData, setFormData] = useState({
    amount: '',
    type: 'EXPENSE',
    description: '',
    merchant: '',
    categoryId: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'CREDIT_CARD',
    notes: '',
    isRecurring: false
  });

  const [categories, setCategories] = useState([]);
  const [suggesting, setSuggesting] = useState(false);

  useEffect(() => {
    // Load categories
    const loadCategories = async () => {
      try {
        const res = await axiosClient.get('/categories');
        setCategories(res.data || []);
      } catch (_) {}
    };
    loadCategories();

    if (initialData) {
      setFormData({
        amount: initialData.amount || '',
        type: initialData.type || 'EXPENSE',
        description: initialData.description || '',
        merchant: initialData.merchant || '',
        categoryId: initialData.categoryId || '',
        date: initialData.date ? new Date(initialData.date).toISOString().split('T')[0] : '',
        paymentMethod: initialData.paymentMethod || 'CREDIT_CARD',
        notes: initialData.notes || '',
        isRecurring: Boolean(initialData.isRecurring)
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Auto categorize button
  const handleAutoSuggest = async () => {
    if (!formData.description && !formData.merchant) return;
    try {
      setSuggesting(true);
      const res = await axiosClient.get('/categories/suggest', {
        params: {
          description: formData.description,
          merchant: formData.merchant,
          type: formData.type
        }
      });
      if (res.data?.category?.id) {
        setFormData((prev) => ({ ...prev, categoryId: res.data.category.id }));
      }
    } catch (_) {
    } finally {
      setSuggesting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount)
    });
  };

  const filteredCategories = categories.filter((c) => c.type === formData.type);

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid-cols-2" style={{ marginBottom: '1rem' }}>
        <div className="form-group">
          <label className="form-label">Type</label>
          <select
            name="type"
            className="form-select"
            value={formData.type}
            onChange={handleChange}
          >
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Amount ($) *</label>
          <input
            type="number"
            step="0.01"
            required
            name="amount"
            className="form-input"
            placeholder="0.00"
            value={formData.amount}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Description *</label>
        <input
          type="text"
          required
          name="description"
          className="form-input"
          placeholder="e.g. Weekly grocery run"
          value={formData.description}
          onChange={handleChange}
        />
      </div>

      <div className="grid-cols-2" style={{ marginBottom: '1rem' }}>
        <div className="form-group">
          <label className="form-label">Merchant / Store</label>
          <input
            type="text"
            name="merchant"
            className="form-input"
            placeholder="e.g. Whole Foods, Uber"
            value={formData.merchant}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <label className="form-label" style={{ margin: 0 }}>Category</label>
            <button
              type="button"
              onClick={handleAutoSuggest}
              disabled={suggesting || (!formData.description && !formData.merchant)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                fontSize: '0.75rem',
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              {suggesting ? 'AI Matching...' : '✨ Auto-Categorize'}
            </button>
          </div>
          <select
            name="categoryId"
            className="form-select"
            value={formData.categoryId}
            onChange={handleChange}
          >
            <option value="">Select Category (or Auto-detect)</option>
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid-cols-2" style={{ marginBottom: '1rem' }}>
        <div className="form-group">
          <label className="form-label">Date</label>
          <input
            type="date"
            name="date"
            className="form-input"
            value={formData.date}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Payment Method</label>
          <select
            name="paymentMethod"
            className="form-select"
            value={formData.paymentMethod}
            onChange={handleChange}
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Notes (Optional)</label>
        <textarea
          name="notes"
          rows={2}
          className="form-textarea"
          placeholder="Add extra details or reference tags..."
          value={formData.notes}
          onChange={handleChange}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button variant="secondary" onClick={onCancel} type="button">
          Cancel
        </Button>
        <Button variant="primary" type="submit" isLoading={isLoading}>
          {initialData ? 'Update Transaction' : 'Save Transaction'}
        </Button>
      </div>
    </form>
  );
}
