import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Receipt } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export default function RecentTransactions({ transactions = [], currency = 'USD' }) {
  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem'
        }}
      >
        <h4 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Recent Transactions</h4>
        <Link
          to="/transactions"
          style={{
            fontSize: '0.8125rem',
            color: 'var(--primary)',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4
          }}
        >
          View All <ArrowRight size={14} />
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
          No recent transactions
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {transactions.map((t) => {
            const isExpense = t.type === 'EXPENSE';
            return (
              <div
                key={t.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.75rem 0',
                  borderBottom: '1px solid var(--border)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: t.category?.color ? `${t.category.color}20` : 'rgba(16, 185, 129, 0.1)',
                      border: '1px solid var(--border)',
                      color: t.category?.color || '#34d399',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Receipt size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{t.description}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {t.category?.name || 'Uncategorized'} • {formatDate(t.date)}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    fontWeight: 700,
                    fontSize: '0.925rem',
                    color: isExpense ? 'var(--danger)' : 'var(--success)'
                  }}
                >
                  {isExpense ? '-' : '+'}
                  {formatCurrency(t.amount, currency)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
