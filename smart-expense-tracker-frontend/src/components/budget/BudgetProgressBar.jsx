import React from 'react';
import { formatCurrency } from '../../utils/formatCurrency';
import { AlertTriangle, CheckCircle, Flame } from 'lucide-react';

export default function BudgetProgressBar({
  categoryName = 'Overall',
  spent = 0,
  amount = 0,
  percentage = 0,
  status = 'HEALTHY',
  currency = 'USD'
}) {
  const cappedPercentage = Math.min(percentage, 100);

  // Dynamic status color
  let fillColor = 'var(--success)';
  let badgeColor = 'badge-income';
  let StatusIcon = CheckCircle;

  if (status === 'EXCEEDED' || percentage >= 100) {
    fillColor = 'var(--danger)';
    badgeColor = 'badge-expense';
    StatusIcon = Flame;
  } else if (status === 'WARNING' || percentage >= 80) {
    fillColor = 'var(--warning)';
    badgeColor = 'badge-warning';
    StatusIcon = AlertTriangle;
  }

  const remaining = Math.max(0, amount - spent);

  return (
    <div className="card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{categoryName}</h4>
        <span className={`badge ${badgeColor}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <StatusIcon size={12} />
          {percentage}%
        </span>
      </div>

      <div className="progress-bar-container" style={{ marginBottom: '0.75rem' }}>
        <div
          className="progress-bar-fill"
          style={{
            width: `${cappedPercentage}%`,
            backgroundColor: fillColor
          }}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
        <span style={{ color: 'var(--text-muted)' }}>
          Spent: <strong>{formatCurrency(spent, currency)}</strong>
        </span>
        <span style={{ color: 'var(--text-muted)' }}>
          Budget: <strong>{formatCurrency(amount, currency)}</strong>
        </span>
      </div>

      <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: percentage >= 100 ? 'var(--danger)' : 'var(--text-muted)', textAlign: 'right' }}>
        {percentage >= 100
          ? `Over budget by ${formatCurrency(spent - amount, currency)}!`
          : `${formatCurrency(remaining, currency)} remaining`}
      </div>
    </div>
  );
}
