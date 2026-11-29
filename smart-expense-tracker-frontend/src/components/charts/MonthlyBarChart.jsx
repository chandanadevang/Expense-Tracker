import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export default function MonthlyBarChart({ data = [], currency = 'USD' }) {
  if (!data || data.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        No historical trends available yet
      </div>
    );
  }

  // Format data for Recharts: group by month
  const monthMap = {};
  data.forEach((item) => {
    const monthKey = formatDate(item.month, { month: 'short', year: '2-digit' });
    if (!monthMap[monthKey]) {
      monthMap[monthKey] = { month: monthKey, Income: 0, Expense: 0 };
    }
    if (item.type === 'INCOME') {
      monthMap[monthKey].Income += item.totalAmount;
    } else {
      monthMap[monthKey].Expense += item.totalAmount;
    }
  });

  const chartData = Object.values(monthMap);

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
          <p style={{ fontWeight: 600, marginBottom: 4, color: '#f8fafc' }}>{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color, margin: '2px 0', fontWeight: 600 }}>
              {entry.name}: {formatCurrency(entry.value, currency)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#18261d" />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#829a8c' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#829a8c' }} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '0.75rem', paddingTop: '8px', color: '#829a8c' }} />
          <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={36} />
          <Bar dataKey="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
