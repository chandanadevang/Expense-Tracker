import React, { useState, useEffect } from 'react';
import { recurringApi } from '../api/recurring.api';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import {
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Calendar,
  CheckCircle,
  Edit3,
  Pause,
  Play,
  Check,
  AlertTriangle
} from 'lucide-react';
import { formatDate } from '../utils/formatDate';
import axiosClient from '../api/axiosClient';
import { OTT_PLATFORMS } from '../data/ottPlatforms';
import OttPlatformsSection from '../components/recurring/OttPlatformsSection';
import OttRecordSheet from '../components/recurring/OttRecordSheet';
import EditRecurringModal from '../components/recurring/EditRecurringModal';

// Currency formatter for Indian Rupee per requirement
export function formatINR(amount) {
  const num = typeof amount === 'number' ? amount : parseFloat(amount || 0);
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(num);
  } catch (_) {
    return `₹${num.toFixed(2)}`;
  }
}

// Helper to parse Platform and Plan from merchant string (e.g. "Netflix - Premium")
export function parseMerchant(merchantString = '') {
  if (merchantString.includes(' - ')) {
    const parts = merchantString.split(' - ');
    return {
      platform: parts[0].trim(),
      plan: parts.slice(1).join(' - ').trim() || '-'
    };
  }
  return {
    platform: merchantString,
    plan: '-'
  };
}

// Check if next renewal is within 7 days
export function isRenewsSoon(nextDueDateStr) {
  if (!nextDueDateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(nextDueDateStr);
  target.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays >= 0 && diffDays <= 7;
}

// Check if renewal is overdue
export function isOverdue(nextDueDateStr) {
  if (!nextDueDateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(nextDueDateStr);
  target.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays < 0;
}

export default function Recurring() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detecting, setDetecting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);

  // OTT Bottom Sheet & Return Banner State
  const [selectedOttPlatform, setSelectedOttPlatform] = useState(null);
  const [isRecordSheetOpen, setIsRecordSheetOpen] = useState(false);
  const [pendingPlatformBanner, setPendingPlatformBanner] = useState(null);

  // Edit Subscription Modal State
  const [editingItem, setEditingItem] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Success notification toast
  const [successToast, setSuccessToast] = useState('');

  const [formData, setFormData] = useState({
    merchant: '',
    categoryId: '',
    amount: '',
    frequency: 'MONTHLY',
    nextDueDate: new Date().toISOString().split('T')[0],
    autoAdd: false
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [recRes, catRes] = await Promise.all([
        recurringApi.getAll(),
        axiosClient.get('/categories')
      ]);
      setItems(recRes.data || []);
      setCategories((catRes.data || []).filter((c) => c.type === 'EXPENSE'));
    } catch (err) {
      console.error('Failed to load recurring expenses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Check if user previously opened an OTT site and is returning to the tab
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        try {
          const stored = sessionStorage.getItem('pending_ott_platform');
          if (stored) {
            setPendingPlatformBanner(JSON.parse(stored));
          }
        } catch (_) {}
      }
    };

    // Also check on initial mount
    try {
      const stored = sessionStorage.getItem('pending_ott_platform');
      if (stored) {
        setPendingPlatformBanner(JSON.parse(stored));
      }
    } catch (_) {}

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleSubscribe = (platform) => {
    window.open(platform.url, '_blank', 'noopener,noreferrer');
    setPendingPlatformBanner(platform);
    try {
      sessionStorage.setItem('pending_ott_platform', JSON.stringify(platform));
    } catch (_) {}
  };

  const handleDismissBanner = () => {
    setPendingPlatformBanner(null);
    try {
      sessionStorage.removeItem('pending_ott_platform');
    } catch (_) {}
  };

  const handleOpenRecordSheet = (platform) => {
    setSelectedOttPlatform(platform);
    setIsRecordSheetOpen(true);
  };

  const handleRecordFromBanner = (platform) => {
    handleDismissBanner();
    handleOpenRecordSheet(platform);
  };

  const handleRecordSuccess = (msg) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(''), 4500);
    fetchData();
  };

  const handleDetectCandidates = async () => {
    try {
      setDetecting(true);
      const res = await recurringApi.detectCandidates();
      setCandidates(res.data || []);
      if ((res.data || []).length === 0) {
        alert('No new recurring patterns detected from your past transaction history.');
      }
    } catch (err) {
      alert(err.message || 'Detection failed');
    } finally {
      setDetecting(false);
    }
  };

  const handleAddFromCandidate = (candidate) => {
    setFormData({
      merchant: candidate.merchant,
      categoryId: candidate.categoryId || '',
      amount: candidate.amount,
      frequency: candidate.frequency,
      nextDueDate: candidate.nextDueDate ? new Date(candidate.nextDueDate).toISOString().split('T')[0] : '',
      autoAdd: false
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await recurringApi.create({
        ...formData,
        amount: parseFloat(formData.amount)
      });
      setIsModalOpen(false);
      setCandidates((prev) => prev.filter((c) => c.merchant !== formData.merchant));
      handleRecordSuccess('Recurring subscription added successfully');
    } catch (err) {
      alert(err.message || 'Failed to save recurring subscription');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePause = async (item) => {
    const nextState = !item.isActive;
    try {
      await recurringApi.update(item.id, { isActive: nextState });
      handleRecordSuccess(
        `Subscription "${item.merchant}" ${nextState ? 'resumed' : 'paused'} successfully`
      );
    } catch (err) {
      alert(err.message || 'Failed to update subscription status');
    }
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setIsEditModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this recurring subscription?')) {
      try {
        await recurringApi.delete(id);
        handleRecordSuccess('Subscription deleted successfully');
      } catch (err) {
        alert(err.message || 'Failed to delete');
      }
    }
  };

  // Compute total monthly spending (normalizing yearly/quarterly to monthly, or raw sum)
  const totalMonthlyCommitment = items
    .filter((i) => i.isActive)
    .reduce((sum, i) => {
      const amt = Number(i.amount);
      if (i.frequency === 'YEARLY') return sum + amt / 12;
      if (i.frequency === 'QUARTERLY') return sum + amt / 3;
      if (i.frequency === 'WEEKLY') return sum + amt * 4.33;
      if (i.frequency === 'BIWEEKLY') return sum + amt * 2.16;
      return sum + amt;
    }, 0);

  return (
    <div>
      {/* Toast Notification */}
      {successToast && (
        <div
          style={{
            position: 'fixed',
            top: '80px',
            right: '24px',
            zIndex: 9999,
            backgroundColor: 'rgba(16, 185, 129, 0.95)',
            color: '#03140a',
            fontWeight: 600,
            padding: '0.875rem 1.25rem',
            borderRadius: 'var(--radius-sm)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5), 0 0 20px rgba(16, 185, 129, 0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            animation: 'fadeInModal 0.2s ease-out'
          }}
        >
          <Check size={18} />
          <span>{successToast}</span>
        </div>
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">Recurring Subscriptions</h1>
          <p className="page-subtitle">Track fixed bills, OTT streaming subscriptions, and recurring commitments</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Button
            variant="outline"
            icon={Sparkles}
            isLoading={detecting}
            onClick={handleDetectCandidates}
            style={{ minHeight: '44px' }}
          >
            Auto-Detect Candidates
          </Button>
          <Button
            variant="primary"
            icon={Plus}
            style={{ minHeight: '44px' }}
            onClick={() => {
              setFormData({
                merchant: '',
                categoryId: '',
                amount: '',
                frequency: 'MONTHLY',
                nextDueDate: new Date().toISOString().split('T')[0],
                autoAdd: false
              });
              setIsModalOpen(true);
            }}
          >
            Add Recurring
          </Button>
        </div>
      </div>

      {/* FEATURE 1 & 2: OTT Platforms Section (Placed ABOVE the Total Active Recurring Spending card) */}
      <OttPlatformsSection
        platforms={OTT_PLATFORMS}
        onSelectPlatform={handleOpenRecordSheet}
        pendingPlatformBanner={pendingPlatformBanner}
        onDismissBanner={handleDismissBanner}
        onSubscribe={handleSubscribe}
      />

      {/* Monthly Total Commitment Banner (Formatted with INR) */}
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: 'var(--bg-card)',
          marginBottom: '1.75rem',
          borderLeft: '4px solid var(--primary)',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Total Active Recurring Spending
          </span>
          <div
            style={{
              fontSize: '1.85rem',
              fontWeight: 800,
              color: '#34d399',
              marginTop: '0.25rem',
              letterSpacing: '-0.02em'
            }}
          >
            {formatINR(totalMonthlyCommitment)}
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 400 }}>
              {' '}
              / month (normalized)
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span className="badge badge-neutral" style={{ fontSize: '0.8125rem' }}>
            {items.filter((i) => i.isActive).length} Active
          </span>
          <span className="badge badge-neutral" style={{ fontSize: '0.8125rem' }}>
            {items.length} Total Tracked
          </span>
        </div>
      </div>

      {/* Auto-detected candidates alert banner */}
      {candidates.length > 0 && (
        <div
          className="card"
          style={{
            borderLeft: '4px solid var(--primary)',
            backgroundColor: 'rgba(16, 185, 129, 0.08)',
            marginBottom: '1.75rem'
          }}
        >
          <h4 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--primary)', marginBottom: '0.5rem' }}>
            ✨ Detected {candidates.length} Potential Recurring Payments
          </h4>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Based on regular intervals in your transaction history, we found these candidates:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {candidates.map((c, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  padding: '0.625rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  flexWrap: 'wrap',
                  gap: '0.5rem'
                }}
              >
                <div>
                  <strong>{c.merchant}</strong> • {formatINR(c.amount)} ({c.frequency})
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  style={{ minHeight: '44px' }}
                  onClick={() => handleAddFromCandidate(c)}
                >
                  Confirm & Track
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FEATURE 6: Subscriptions Table with Platform, Plan, Amount, Cycle, Next Renewal Date, Status, Edit, Pause/Resume, Delete */}
      {loading ? (
        <Loader message="Loading recurring schedules..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={RefreshCw}
          title="No recurring subscriptions"
          description="Use the OTT Platforms catalog above or click Add Recurring to track your subscription renewal dates."
          actionLabel="Add Subscription"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="table-responsive card" style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Platform</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Cycle</th>
                <th>Next Renewal Date</th>
                <th>Status</th>
                <th>Auto-Log</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const { platform, plan } = parseMerchant(item.merchant);
                const renewsSoon = isRenewsSoon(item.nextDueDate);
                const overdue = isOverdue(item.nextDueDate);

                return (
                  <tr
                    key={item.id}
                    style={{
                      opacity: item.isActive ? 1 : 0.65,
                      backgroundColor: !item.isActive ? 'rgba(0, 0, 0, 0.25)' : undefined
                    }}
                  >
                    {/* Platform */}
                    <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span>{platform}</span>
                      </div>
                    </td>

                    {/* Plan */}
                    <td style={{ color: plan !== '-' ? '#cbd5e1' : 'var(--text-dim)' }}>
                      {plan}
                    </td>

                    {/* Amount formatted in INR */}
                    <td style={{ fontWeight: 700, color: '#34d399', whiteSpace: 'nowrap' }}>
                      {formatINR(item.amount)}
                    </td>

                    {/* Cycle / Frequency */}
                    <td>
                      <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>
                        {item.frequency.toLowerCase()}
                      </span>
                    </td>

                    {/* Next Renewal Date */}
                    <td>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', flexWrap: 'wrap' }}>
                        <span style={{ color: 'var(--text-main)', fontSize: '0.85rem' }}>
                          {formatDate(item.nextDueDate)}
                        </span>
                        {item.isActive && renewsSoon && (
                          <span
                            className="badge badge-soon"
                            title="This subscription renews within 7 days"
                          >
                            Renews soon
                          </span>
                        )}
                        {item.isActive && !renewsSoon && overdue && (
                          <span className="badge badge-expense" title="Renewal date has passed">
                            Overdue
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Status: Active or Paused */}
                    <td>
                      {item.isActive ? (
                        <span className="badge badge-income">Active</span>
                      ) : (
                        <span className="badge badge-neutral" style={{ color: '#94a3b8' }}>
                          Paused
                        </span>
                      )}
                    </td>

                    {/* Auto-Log */}
                    <td>
                      {item.autoAdd ? (
                        <span className="badge badge-income" style={{ fontSize: '0.7rem' }}>
                          Auto
                        </span>
                      ) : (
                        <span className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>
                          Manual
                        </span>
                      )}
                    </td>

                    {/* Actions: Edit, Pause/Resume, Delete */}
                    <td style={{ textAlign: 'right' }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.375rem',
                          justifyContent: 'flex-end'
                        }}
                      >
                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(item)}
                          className="btn btn-outline btn-sm"
                          style={{
                            minHeight: '44px',
                            minWidth: '44px',
                            padding: '0 0.5rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                          title="Edit subscription details"
                          aria-label={`Edit ${platform}`}
                        >
                          <Edit3 size={15} />
                        </button>

                        {/* Pause / Resume Button */}
                        <button
                          type="button"
                          onClick={() => handleTogglePause(item)}
                          className={`btn btn-sm ${item.isActive ? 'btn-outline' : 'btn-secondary'}`}
                          style={{
                            minHeight: '44px',
                            minWidth: '44px',
                            padding: '0 0.5rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: item.isActive ? '#f59e0b' : '#10b981'
                          }}
                          title={item.isActive ? 'Pause subscription' : 'Resume subscription'}
                          aria-label={item.isActive ? `Pause ${platform}` : `Resume ${platform}`}
                        >
                          {item.isActive ? <Pause size={15} /> : <Play size={15} />}
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="btn btn-outline btn-sm"
                          style={{
                            minHeight: '44px',
                            minWidth: '44px',
                            padding: '0 0.5rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--danger)'
                          }}
                          title="Delete subscription"
                          aria-label={`Delete ${platform}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* FEATURE 3: Mobile Bottom Sheet for Recording OTT Purchases */}
      <OttRecordSheet
        isOpen={isRecordSheetOpen}
        onClose={() => setIsRecordSheetOpen(false)}
        platform={selectedOttPlatform}
        categories={categories}
        onSuccess={handleRecordSuccess}
      />

      {/* FEATURE 6: Edit Recurring Modal */}
      <EditRecurringModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingItem(null);
        }}
        item={editingItem}
        categories={categories}
        onSuccess={handleRecordSuccess}
      />

      {/* Original Add Modal (Custom / Manual Subscriptions) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Track Recurring Subscription"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Service / Merchant *</label>
            <input
              type="text"
              required
              className="form-input"
              style={{ minHeight: '44px' }}
              placeholder="e.g. Netflix, Spotify, Gym, Cloud Storage"
              value={formData.merchant}
              onChange={(e) => setFormData({ ...formData, merchant: e.target.value })}
            />
          </div>

          <div className="grid-cols-2">
            <div className="form-group">
              <label className="form-label">Amount (₹ INR) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                className="form-input"
                style={{ minHeight: '44px' }}
                placeholder="199.00"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                style={{ minHeight: '44px' }}
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                required
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-cols-2">
            <div className="form-group">
              <label className="form-label">Frequency *</label>
              <select
                className="form-select"
                style={{ minHeight: '44px' }}
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
              >
                <option value="WEEKLY">Weekly</option>
                <option value="BIWEEKLY">Biweekly</option>
                <option value="MONTHLY">Monthly</option>
                <option value="QUARTERLY">Quarterly</option>
                <option value="YEARLY">Yearly</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Next Due Date *</label>
              <input
                type="date"
                required
                className="form-input"
                style={{ minHeight: '44px' }}
                value={formData.nextDueDate}
                onChange={(e) => setFormData({ ...formData, nextDueDate: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minHeight: '44px' }}>
            <input
              type="checkbox"
              id="autoAdd"
              checked={formData.autoAdd}
              onChange={(e) => setFormData({ ...formData, autoAdd: e.target.checked })}
              style={{ width: '18px', height: '18px', accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
            <label htmlFor="autoAdd" style={{ fontSize: '0.875rem', cursor: 'pointer' }}>
              Automatically log as a transaction when due
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <Button variant="secondary" style={{ minHeight: '44px' }} onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" style={{ minHeight: '44px' }} type="submit" isLoading={submitting}>
              Track Subscription
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
