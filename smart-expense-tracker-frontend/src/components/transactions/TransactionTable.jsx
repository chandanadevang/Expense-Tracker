import React from 'react';
import { Edit2, Trash2, Tag, Calendar, DollarSign } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export default function TransactionTable({
  transactions = [],
  onEdit,
  onDelete,
  currency = 'USD'
}) {
  return (
    <div className="table-responsive card" style={{ padding: 0 }}>
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description & Merchant</th>
            <th>Category</th>
            <th>Type</th>
            <th>Amount</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => {
            const isExpense = t.type === 'EXPENSE';
            return (
              <tr key={t.id}>
                <td style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                  {formatDate(t.date)}
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{t.description}</div>
                  {t.merchant && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {t.merchant}
                    </div>
                  )}
                </td>
                <td>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.2rem 0.6rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.75rem',
                      backgroundColor: '#121c16',
                      border: '1px solid var(--border)',
                      color: t.category?.color || '#34d399'
                    }}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: t.category?.color || '#64748b'
                      }}
                    />
                    {t.category?.name || 'Uncategorized'}
                  </span>
                </td>
                <td>
                  <span className={`badge ${isExpense ? 'badge-expense' : 'badge-income'}`}>
                    {t.type}
                  </span>
                </td>
                <td
                  style={{
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    color: isExpense ? 'var(--danger)' : 'var(--success)'
                  }}
                >
                  {isExpense ? '-' : '+'}
                  {formatCurrency(t.amount, currency)}
                </td>
                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <button
                    onClick={() => onEdit(t)}
                    title="Edit transaction"
                    className="btn btn-outline btn-sm"
                    style={{ marginRight: '0.5rem', padding: '0.3rem 0.5rem' }}
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => onDelete(t.id)}
                    title="Delete transaction"
                    className="btn btn-outline btn-sm"
                    style={{ color: 'var(--danger)', padding: '0.3rem 0.5rem' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
