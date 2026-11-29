import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  ScanLine,
  PieChart,
  WalletCards,
  RefreshCw,
  Bell,
  FileText,
  User,
  Zap
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/transactions', label: 'Transactions', icon: Receipt },
  { path: '/scan-receipt', label: 'Scan Receipt (AI)', icon: ScanLine },
  { path: '/budgets', label: 'Budgets', icon: WalletCards },
  { path: '/analytics', label: 'Analytics & AI', icon: PieChart },
  { path: '/recurring', label: 'Recurring Subscriptions', icon: RefreshCw },
  { path: '/notifications', label: 'Notifications', icon: Bell },
  { path: '/reports', label: 'Reports & Export', icon: FileText },
  { path: '/profile', label: 'Profile Settings', icon: User }
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div
        style={{
          height: 64,
          padding: '0 1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          borderBottom: '1px solid var(--border)'
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 'var(--radius-sm)',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: '#03140a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 16px rgba(16, 185, 129, 0.45)'
          }}
        >
          <Zap size={20} strokeWidth={2.6} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontWeight: 800, fontSize: '1.15rem', color: '#ffffff', letterSpacing: '-0.02em' }}>
            Cubic
          </span>
          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--primary)' }}>
            Expense
          </span>
        </div>
      </div>

      <nav style={{ padding: '1.25rem 0.75rem', flex: 1, overflowY: 'auto' }}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.875rem',
                padding: '0.625rem 0.875rem',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '0.35rem',
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#34d399' : 'var(--text-muted)',
                backgroundColor: isActive ? 'rgba(16, 185, 129, 0.12)' : 'transparent',
                border: isActive ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid transparent',
                boxShadow: isActive ? '0 0 15px rgba(16, 185, 129, 0.12)' : 'none',
                transition: 'all 0.15s ease'
              })}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div
        style={{
          padding: '1rem',
          borderTop: '1px solid var(--border)',
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          textAlign: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px'
        }}
      >
        <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--primary)', boxShadow: '0 0 8px var(--primary)' }} />
        <span>Cyber AI Finance</span>
      </div>
    </aside>
  );
}
