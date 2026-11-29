import React, { useState, useEffect } from 'react';
import { X, Calendar, CreditCard, DollarSign, ShieldAlert, Check, Loader2 } from 'lucide-react';
import { transactionApi } from '../../api/transaction.api';
import { recurringApi } from '../../api/recurring.api';

// Helper to calculate next renewal date based on billing cycle
function calculateNextRenewalDate(purchaseDateStr, cycle = 'monthly') {
  if (!purchaseDateStr) return '';
  const parts = purchaseDateStr.split('-').map(Number);
  if (parts.length !== 3) return '';
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (isNaN(date.getTime())) return '';

  const c = (cycle || 'monthly').toLowerCase();
  if (c === 'monthly') {
    date.setMonth(date.getMonth() + 1);
  } else if (c === 'quarterly') {
    date.setMonth(date.getMonth() + 3);
  } else if (c === 'yearly') {
    date.setFullYear(date.getFullYear() + 1);
  }

  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function OttRecordSheet({
  isOpen,
  onClose,
  platform,
  categories = [],
  onSuccess
}) {
  const [planName, setPlanName] = useState('');
  const [amount, setAmount] = useState('');
  const [cycle, setCycle] = useState('monthly');
  const [purchaseDate, setPurchaseDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [trackRenewals, setTrackRenewals] = useState(true);
  const [nextRenewalDate, setNextRenewalDate] = useState(() =>
    calculateNextRenewalDate(new Date().toISOString().split('T')[0], 'monthly')
  );
  const [isManualRenewalDate, setIsManualRenewalDate] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Reset or initialize state when opening
  useEffect(() => {
    if (isOpen) {
      setPlanName('');
      setAmount('');
      setCycle('monthly');
      const today = new Date().toISOString().split('T')[0];
      setPurchaseDate(today);
      setPaymentMethod('UPI');
      setTrackRenewals(true);
      setNextRenewalDate(calculateNextRenewalDate(today, 'monthly'));
      setIsManualRenewalDate(false);
      setErrorMessage('');
      setLoading(false);
    }
  }, [isOpen, platform]);

  // Recalculate renewal date when purchaseDate or cycle changes, unless manually modified
  const handleDateOrCycleChange = (newDate, newCycle) => {
    if (!isManualRenewalDate) {
      setNextRenewalDate(calculateNextRenewalDate(newDate, newCycle));
    }
  };

  if (!isOpen || !platform) return null;

  const platformName = typeof platform === 'string' ? platform : platform.name;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      setErrorMessage('Please enter a valid amount paid.');
      return;
    }

    if (!planName.trim()) {
      setErrorMessage('Please enter a plan name (e.g., Premium, Standard, Annual).');
      return;
    }

    if (!purchaseDate) {
      setErrorMessage('Please enter a valid purchase date.');
      return;
    }

    if (trackRenewals && !nextRenewalDate) {
      setErrorMessage('Please enter the next renewal date.');
      return;
    }

    setLoading(true);

    try {
      const parsedAmount = parseFloat(amount);

      // 1. Duplicate guard: Query existing transactions for same merchant, amount, date
      let isDuplicate = false;
      try {
        const txCheckRes = await transactionApi.getAll({ search: platformName });
        const existingList = txCheckRes.data?.transactions || (Array.isArray(txCheckRes.data) ? txCheckRes.data : []);
        
        isDuplicate = existingList.some((tx) => {
          const txDesc = (tx.description || '').toLowerCase();
          const txMerchant = (tx.merchant || '').toLowerCase();
          const pTarget = platformName.toLowerCase();
          const matchesMerchant = txMerchant === pTarget || txMerchant.includes(pTarget) || txDesc.includes(pTarget);
          const matchesAmount = Math.abs(parseFloat(tx.amount) - parsedAmount) < 0.01;
          const txDate = tx.date ? new Date(tx.date).toISOString().split('T')[0] : '';
          const matchesDate = txDate === purchaseDate;
          return matchesMerchant && matchesAmount && matchesDate;
        });
      } catch (checkErr) {
        console.warn('Duplicate check warning:', checkErr);
      }

      if (isDuplicate) {
        const proceed = window.confirm('You already recorded this. Save again?');
        if (!proceed) {
          setLoading(false);
          return;
        }
      }

      // 2. Resolve category: Entertainment & Subscriptions or first expense category
      const targetCategory =
        categories.find((c) => {
          const n = c.name.toLowerCase();
          return n.includes('entertainment') || n.includes('subscription');
        }) || categories[0];

      if (!targetCategory) {
        throw new Error('No suitable expense category found. Please ensure categories are loaded.');
      }

      // 3. Create expense transaction using existing transaction API
      const txPayload = {
        amount: parsedAmount,
        type: 'EXPENSE',
        description: `${platformName} ${planName.trim()}`,
        merchant: platformName,
        date: purchaseDate,
        categoryId: targetCategory.id,
        paymentMethod,
        isRecurring: trackRenewals,
        notes: `OTT subscription recorded via ${platformName} catalog`
      };

      await transactionApi.create(txPayload);

      // 4. If "Track renewals" is on, create recurring entry using existing recurring API
      if (trackRenewals) {
        const recPayload = {
          categoryId: targetCategory.id,
          merchant: `${platformName} - ${planName.trim()}`,
          amount: parsedAmount,
          frequency: cycle.toUpperCase(), // 'MONTHLY', 'QUARTERLY', 'YEARLY'
          nextDueDate: nextRenewalDate,
          autoAdd: false
        };

        await recurringApi.create(recPayload);
      }

      // 5. Success callback to refresh all lists and dashboard
      onSuccess?.(`Successfully recorded ${platformName} ${planName.trim()} purchase!`);
      onClose();
    } catch (err) {
      console.error('Failed to save subscription:', err);
      // Keep sheet open on error so nothing entered is lost
      setErrorMessage(
        err.response?.data?.message || err.message || 'An error occurred while saving. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="bottom-sheet-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.82)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        zIndex: 100,
        padding: 0
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div
        className="bottom-sheet-content"
        style={{
          background: 'var(--bg-card)',
          borderTop: '1px solid var(--border)',
          borderLeft: '1px solid var(--border)',
          borderRight: '1px solid var(--border)',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.9), 0 0 25px rgba(16, 185, 129, 0.15)',
          animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Mobile drag handle */}
        <div style={{ padding: '0.75rem 0 0.25rem', display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              width: '42px',
              height: '4px',
              borderRadius: '2px',
              background: '#263e2f'
            }}
          />
        </div>

        {/* Sheet Header */}
        <div
          style={{
            padding: '0.875rem 1.5rem',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Record Subscription
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Log payment to <strong style={{ color: '#34d399' }}>{platformName}</strong>
            </p>
          </div>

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
              height: '44px',
              borderRadius: 'var(--radius-sm)'
            }}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          style={{
            padding: '1.25rem 1.5rem 1.5rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.125rem'
          }}
        >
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

          {/* Platform Name (prefilled) */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Platform Name</label>
            <input
              type="text"
              className="form-input"
              value={platformName}
              readOnly
              style={{
                minHeight: '44px',
                backgroundColor: '#070b09',
                color: '#a7f3d0',
                fontWeight: 600,
                cursor: 'not-allowed'
              }}
            />
          </div>

          {/* Plan Name */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Plan Name *</label>
            <input
              type="text"
              required
              className="form-input"
              style={{ minHeight: '44px' }}
              placeholder="e.g. Standard Mobile, Premium 4K, Annual Super"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
            />
          </div>

          {/* Amount Paid & Billing Cycle */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Amount Paid (₹ INR, incl. GST) *</label>
              <div style={{ position: 'relative' }}>
                <span
                  style={{
                    position: 'absolute',
                    left: '0.875rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#34d399',
                    fontWeight: 700,
                    fontSize: '1rem'
                  }}
                >
                  ₹
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  className="form-input"
                  style={{ minHeight: '44px', paddingLeft: '2rem', fontWeight: 600 }}
                  placeholder="199.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Billing Cycle *</label>
              <select
                className="form-select"
                style={{ minHeight: '44px' }}
                value={cycle}
                onChange={(e) => {
                  const newCycle = e.target.value;
                  setCycle(newCycle);
                  handleDateOrCycleChange(purchaseDate, newCycle);
                }}
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>

          {/* Purchase Date & Payment Method */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Purchase Date *</label>
              <input
                type="date"
                required
                className="form-input"
                style={{ minHeight: '44px' }}
                value={purchaseDate}
                onChange={(e) => {
                  const newDate = e.target.value;
                  setPurchaseDate(newDate);
                  handleDateOrCycleChange(newDate, cycle);
                }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Payment Method *</label>
              <select
                className="form-select"
                style={{ minHeight: '44px' }}
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Net Banking">Net Banking</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Track renewals toggle */}
          <div
            style={{
              padding: '0.875rem 1rem',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)'
            }}
          >
            <label
              htmlFor="trackRenewalsCheckbox"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer',
                minHeight: '44px',
                userSelect: 'none'
              }}
            >
              <input
                type="checkbox"
                id="trackRenewalsCheckbox"
                checked={trackRenewals}
                onChange={(e) => setTrackRenewals(e.target.checked)}
                style={{
                  width: '20px',
                  height: '20px',
                  accentColor: 'var(--primary)',
                  cursor: 'pointer'
                }}
              />
              <div>
                <span style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.9rem' }}>
                  Track renewals
                </span>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                  Add to Recurring Subscriptions to track upcoming renewal cycles
                </p>
              </div>
            </label>

            {/* Next renewal date: auto-calculated and editable */}
            {trackRenewals && (
              <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                <label className="form-label" style={{ fontSize: '0.8125rem' }}>
                  Next Renewal Date (Auto-calculated from {cycle} cycle) *
                </label>
                <input
                  type="date"
                  required={trackRenewals}
                  className="form-input"
                  style={{ minHeight: '44px' }}
                  value={nextRenewalDate}
                  onChange={(e) => {
                    setIsManualRenewalDate(true);
                    setNextRenewalDate(e.target.value);
                  }}
                />
              </div>
            )}
          </div>

          {/* Bottom Sheet Actions */}
          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              justifyContent: 'flex-end',
              marginTop: '0.5rem',
              flexWrap: 'wrap'
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              style={{ minHeight: '44px', flex: '1 1 120px' }}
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
                flex: '2 1 180px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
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
                  <span>Save Record</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
