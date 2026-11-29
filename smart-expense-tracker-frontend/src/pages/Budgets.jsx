import React, { useState } from 'react';
import { useBudgets } from '../hooks/useBudgets';
import { useAuth } from '../hooks/useAuth';
import BudgetProgressBar from '../components/budget/BudgetProgressBar';
import BudgetForm from '../components/budget/BudgetForm';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import { Plus, WalletCards, BellRing, Edit2, Trash2 } from 'lucide-react';
import { budgetApi } from '../api/budget.api';

export default function Budgets() {
  const { user } = useAuth();
  const { budgets, loading, error, createBudget, updateBudget, deleteBudget, refetch } = useBudgets();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(false);

  const handleOpenAdd = () => {
    setEditingBudget(null);
    setIsModalOpen(true);
  };

  const handleEdit = (budget) => {
    setEditingBudget(budget);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this budget limit?')) {
      try {
        await deleteBudget(id);
      } catch (err) {
        alert(err.message || 'Failed to delete budget');
      }
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      setSubmitting(true);
      if (editingBudget) {
        await updateBudget(editingBudget.id, formData);
      } else {
        await createBudget(formData);
      }
      setIsModalOpen(false);
    } catch (err) {
      alert(err.message || 'Failed to save budget');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRunCheck = async () => {
    try {
      setChecking(true);
      const res = await budgetApi.checkThresholds();
      alert(`Budget evaluation complete: ${res.data.alertsGenerated} threshold notifications issued.`);
    } catch (err) {
      alert(err.message || 'Budget check failed');
    } finally {
      setChecking(false);
    }
  };

  const currency = user?.currency || 'USD';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Budgets</h1>
          <p className="page-subtitle">Set monthly limits and get automated alerts at 80% and 100% threshold</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="outline" icon={BellRing} isLoading={checking} onClick={handleRunCheck}>
            Test Alerts
          </Button>
          <Button variant="primary" icon={Plus} onClick={handleOpenAdd}>
            Create Budget
          </Button>
        </div>
      </div>

      {loading ? (
        <Loader message="Loading active budgets and spend progress..." />
      ) : error ? (
        <div className="card" style={{ color: 'var(--danger)', padding: '2rem', textAlign: 'center' }}>
          {error}
        </div>
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={WalletCards}
          title="No budgets configured"
          description="Create spending limits for categories like Dining, Groceries, or Shopping to stay on track."
          actionLabel="Create Budget"
          onAction={handleOpenAdd}
        />
      ) : (
        <div className="grid-cols-2">
          {budgets.map((b) => (
            <div key={b.id} style={{ position: 'relative' }}>
              <BudgetProgressBar
                categoryName={b.category?.name || 'Overall Monthly Budget'}
                spent={b.spent}
                amount={b.amount}
                percentage={b.percentage}
                status={b.status}
                currency={currency}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '1.25rem',
                  right: '5.5rem',
                  display: 'flex',
                  gap: '0.25rem'
                }}
              >
                <button
                  onClick={() => handleEdit(b)}
                  title="Edit budget"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-muted)',
                    padding: 4
                  }}
                >
                  <Edit2 size={15} />
                </button>
                <button
                  onClick={() => handleDelete(b.id)}
                  title="Delete budget"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--danger)',
                    padding: 4
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBudget ? 'Edit Spending Budget' : 'Set New Spending Budget'}
      >
        <BudgetForm
          initialData={editingBudget}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsModalOpen(false)}
          isLoading={submitting}
        />
      </Modal>
    </div>
  );
}
