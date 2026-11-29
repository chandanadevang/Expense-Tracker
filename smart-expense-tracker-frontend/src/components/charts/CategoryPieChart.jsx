import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatCurrency } from '../../utils/formatCurrency';

const DEFAULT_COLORS = ['#10b981', '#34d399', '#a3e635', '#06b6d4', '#4ade80', '#2dd4bf', '#84cc16', '#14b8a6'];

export default function CategoryPieChart({ data = [], currency = 'USD' }) {
  if (!data || data.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        No category data available for this timeframe
      </div>
    );
  }

  const chartData = data.map((item, idx) => ({
    name: item.categoryName || item.name || 'Other',
    value: parseFloat(item.totalAmount || item.value || 0),
    color: item.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length]
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const p = payload[0];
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
          <p style={{ fontWeight: 600, color: p.payload.color }}>{p.name}</p>
          <p style={{ color: 'var(--text-main)', marginTop: 2, fontWeight: 700 }}>
            {formatCurrency(p.value, currency)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={3}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            layout="horizontal"
            verticalAlign="bottom"
            align="center"
            iconType="circle"
            wrapperStyle={{ fontSize: '0.75rem', paddingTop: '10px' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
