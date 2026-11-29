import React from 'react';
import { ArrowDownRight, ArrowUpRight, DollarSign, PiggyBank, TrendingUp, Wallet } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

export default function SummaryCards({
  income = 0,
  expense = 0,
  savings = 0,
  savingsRate = 0,
  comparison = {},
  currency = 'USD'
}) {
  const expenseChange = comparison.expenseChangePct || 0;
  const isExpenseIncreased = expenseChange > 0;

  return (
    <div className="grid-cols-4" style={{ marginBottom: '1.75rem' }}>
      {/* Total Income */}
      <div className="card" style={{ borderLeft: '3px solid var(--primary)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            Total Income
          </span>
          <div
            style={{
              padding: '0.45rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: 'var(--primary)',
              boxShadow: '0 0 10px rgba(16, 185, 129, 0.2)'
            }}
          >
            <TrendingUp size={18} />
          </div>
        </div>
        <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0.5rem 0 0.25rem', color: '#34d399', letterSpacing: '-0.02em' }}>
          {formatCurrency(income, currency)}
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>This month</span>
      </div>

      {/* Total Expense */}
      <div className="card" style={{ borderLeft: '3px solid var(--danger)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            Total Expenses
          </span>
          <div
            style={{
              padding: '0.45rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: 'var(--danger)',
              boxShadow: '0 0 10px rgba(239, 68, 68, 0.2)'
            }}
          >
            <Wallet size={18} />
          </div>
        </div>
        <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0.5rem 0 0.25rem', color: '#f87171', letterSpacing: '-0.02em' }}>
          {formatCurrency(expense, currency)}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}>
          {expenseChange !== 0 ? (
            <>
              {isExpenseIncreased ? (
                <ArrowUpRight size={14} color="var(--danger)" />
              ) : (
                <ArrowDownRight size={14} color="var(--success)" />
              )}
              <span style={{ color: isExpenseIncreased ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>
                {Math.abs(expenseChange)}%
              </span>
              <span style={{ color: 'var(--text-muted)' }}>vs last month</span>
            </>
          ) : (
            <span style={{ color: 'var(--text-muted)' }}>No change vs last month</span>
          )}
        </div>
      </div>

      {/* Net Savings */}
      <div className="card" style={{ borderLeft: `3px solid ${savings >= 0 ? 'var(--primary)' : 'var(--danger)'}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            Net Savings
          </span>
          <div
            style={{
              padding: '0.45rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: savings >= 0 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              border: `1px solid ${savings >= 0 ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
              color: savings >= 0 ? 'var(--success)' : 'var(--danger)',
              boxShadow: `0 0 10px ${savings >= 0 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
            }}
          >
            <PiggyBank size={18} />
          </div>
        </div>
        <div
          style={{
            fontSize: '1.6rem',
            fontWeight: 800,
            margin: '0.5rem 0 0.25rem',
            color: savings >= 0 ? '#f8fafc' : '#f87171',
            letterSpacing: '-0.02em'
          }}
        >
          {formatCurrency(savings, currency)}
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {savings >= 0 ? 'Positive cashflow' : 'Deficit this month'}
        </span>
      </div>

      {/* Savings Rate */}
      <div className="card" style={{ borderLeft: '3px solid var(--accent-lime)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            Savings Rate
          </span>
          <div
            style={{
              padding: '0.45rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(163, 230, 53, 0.15)',
              border: '1px solid rgba(163, 230, 53, 0.3)',
              color: 'var(--accent-lime)',
              boxShadow: '0 0 10px rgba(163, 230, 53, 0.2)'
            }}
          >
            <DollarSign size={18} />
          </div>
        </div>
        <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0.5rem 0 0.25rem', color: '#a3e635', letterSpacing: '-0.02em' }}>
          {savingsRate}%
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Target: 20%+</span>
      </div>
    </div>
  );
}
