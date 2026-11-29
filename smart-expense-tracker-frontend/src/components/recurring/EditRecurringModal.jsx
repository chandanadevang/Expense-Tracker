import React, { useState, useEffect } from 'react';
import { X, Check, Loader2, ShieldAlert } from 'lucide-react';
import { recurringApi } from '../../api/recurring.api';

export default function EditRecurringModal({
  isOpen,
  onClose,
  item,
  categories = [],
  onSuccess
}) {
  const [platform, setPlatform] = useState('');
  const [plan, setPlan] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [frequency, setFrequency] = useState('MONTHLY');
  const [nextDueDate, setNextDueDate] = useState('');
  const [autoAdd, setAutoAdd] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen && item) {
      const merchantStr = item.merchant || '';
      if (merchantStr.includes(' - ')) {
        const parts = merchantStr.split(' - ');
        setPlatform(parts[0].trim());
        setPlan(parts.slice(1).join(' - ').trim());
      } else {
        setPlatform(merchantStr);
        setPlan('');
      }

      setAmount(item.amount || '');
      setCategoryId(item.categoryId || (item.category?.id || ''));
      setFrequency(item.frequency || 'MONTHLY');
      setNextDueDate(
        item.nextDueDate ? new Date(item.nextDueDate).toISOString().split('T')[0] : ''
      );
      setAutoAdd(Boolean(item.autoAdd));
      setIsActive(item.isActive !== undefined ? item.isActive : true);
      setErrorMessage('');
      setLoading(false);
    }
  }, [isOpen, item]);

  if (!isOpen || !item) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!platform.trim()) {
      setErrorMessage('Platform / merchant name is required');
      return;
    }
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      setErrorMessage('Please enter a valid amount');
      return;
    }
    if (!nextDueDate) {
      setErrorMessage('Next due date is required');
      return;
    }

    setLoading(true);
    try {
      const fullMerchant = plan.trim() ? `${platform.trim()} - ${plan.trim()}` : platform.trim();

      const payload = {
        merchant: fullMerchant,
        categoryId: categoryId || undefined,
        amount: parseFloat(amount),
        frequency,
        nextDueDate,
        autoAdd,
        isActive
      };

      await recurringApi.update(item.id, payload);
      onSuccess?.('Recurring subscription updated successfully');
      onClose();
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || err.message || 'Failed to update subscription'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div className="modal-content" style={{ maxWidth: '520px' }}>
        <div className="modal-header">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
            Edit Subscription
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '44px',
              height: '44px'
            }}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
          {errorMessage && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.625rem',
                padding: '0.75rem 1rem',
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: 'var(--radius-sm)',
                color: '#f87171',
                fontSize: '0.875rem'
              }}
            >
              <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>{errorMessage}</div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Platform / Service *</label>
              <input
                type="text"
                required
                className="form-input"
                style={{ minHeight: '44px' }}
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Plan Name</label>
              <input
                type="text"
                className="form-input"
                style={{ minHeight: '44px' }}
                placeholder="e.g. Premium, Standard, Family"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Amount (₹ INR) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                className="form-input"
                style={{ minHeight: '44px', fontWeight: 600 }}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Cycle / Frequency *</label>
              <select
                className="form-select"
                style={{ minHeight: '44px' }}
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
              >
                <option value="WEEKLY">Weekly</option>
                <option value="BIWEEKLY">Biweekly</option>
                <option value="MONTHLY">Monthly</option>
                <option value="QUARTERLY">Quarterly</option>
                <option value="YEARLY">Yearly</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Next Due Date *</label>
              <input
                type="date"
                required
                className="form-input"
                style={{ minHeight: '44px' }}
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Category</label>
              <select
                className="form-select"
                style={{ minHeight: '44px' }}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Keep current</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.25rem' }}>
            <label
              htmlFor="editIsActive"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer',
                minHeight: '44px'
              }}
            >
              <input
                type="checkbox"
                id="editIsActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                style={{ width: '20px', height: '20px', accentColor: 'var(--primary)' }}
              />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                Active subscription (uncheck to Pause)
              </span>
            </label>

            <label
              htmlFor="editAutoAdd"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer',
                minHeight: '44px'
              }}
            >
              <input
                type="checkbox"
                id="editAutoAdd"
                checked={autoAdd}
                onChange={(e) => setAutoAdd(e.target.checked)}
                style={{ width: '20px', height: '20px', accentColor: 'var(--primary)' }}
              />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                Automatically log as transaction when due
              </span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ minHeight: '44px', padding: '0 1.25rem' }}
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              style={{
                minHeight: '44px',
                padding: '0 1.5rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="spinner" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check size={18} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
