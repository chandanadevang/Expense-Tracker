import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export default function TrendLineChart({ data = [], currency = 'USD' }) {
  if (!data || data.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        No trend data available for this range
      </div>
    );
  }

  const chartData = data.map((d) => ({
    date: formatDate(d.day || d.month, { month: 'short', day: 'numeric' }),
    amount: parseFloat(d.totalAmount || d.amount || 0)
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: '#0a0f0c',
            padding: '0.625rem 0.875rem',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.8), 0 0 12px rgba(16, 185, 129, 0.2)',
            fontSize: '0.8125rem'
          }}
        >
          <p style={{ color: 'var(--text-muted)' }}>{label}</p>
          <p style={{ fontWeight: 700, color: '#34d399', marginTop: 2 }}>
            {formatCurrency(payload[0].value, currency)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#18261d" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#829a8c' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#829a8c' }} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="amount"
            stroke="var(--primary)"
            strokeWidth={3}
            dot={{ r: 3, fill: 'var(--primary)' }}
            activeDot={{ r: 6, stroke: '#34d399', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
