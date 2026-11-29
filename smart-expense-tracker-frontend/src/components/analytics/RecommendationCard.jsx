import React from 'react';
import { Sparkles, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function RecommendationCard({ recommendation, onApplyAction }) {
  const { title, severity, category, recommendation: text, potentialSavings, action } = recommendation;

  const getSeverityBadge = () => {
    switch (severity) {
      case 'HIGH':
        return <span className="badge badge-expense">High Priority</span>;
      case 'MEDIUM':
        return <span className="badge badge-warning">Moderate</span>;
      case 'LOW':
      default:
        return <span className="badge badge-neutral">Smart Tip</span>;
    }
  };

  return (
    <div
      className="card"
      style={{
        borderLeft: `4px solid ${
          severity === 'HIGH' ? 'var(--danger)' : severity === 'MEDIUM' ? 'var(--warning)' : 'var(--primary)'
        }`,
        position: 'relative'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={18} color="var(--primary)" />
          <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{title}</h4>
        </div>
        {getSeverityBadge()}
      </div>

      <p style={{ fontSize: '0.875rem', color: '#cbd5e1', marginBottom: '1rem', lineHeight: 1.6 }}>
        {text}
      </p>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
          paddingTop: '0.75rem',
          borderTop: '1px solid var(--border)'
        }}
      >
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Category: <strong>{category}</strong>
          {potentialSavings && ` • Est. Savings: ${potentialSavings}`}
        </span>

        {action && (
          <button
            onClick={() => onApplyAction?.(action)}
            className="btn btn-outline btn-sm"
            style={{ fontSize: '0.75rem', color: 'var(--primary)', borderColor: 'var(--primary-light)' }}
          >
            {action} <ArrowRight size={12} />
          </button>
        )}
      </div>
    </div>
  );
}
