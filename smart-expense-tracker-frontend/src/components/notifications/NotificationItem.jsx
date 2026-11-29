import React from 'react';
import { AlertCircle, Calendar, Sparkles, Bell } from 'lucide-react';
import { timeAgo } from '../../utils/formatDate';

export default function NotificationItem({ notification, onMarkAsRead }) {
  const getIcon = () => {
    switch (notification.type) {
      case 'BUDGET_ALERT':
        return <AlertCircle size={18} color="#ef4444" />;
      case 'RECURRING_DUE':
        return <Calendar size={18} color="#f59e0b" />;
      case 'RECOMMENDATION':
        return <Sparkles size={18} color="var(--primary)" />;
      default:
        return <Bell size={18} color="var(--text-muted)" />;
    }
  };

  return (
    <div
      onClick={() => !notification.isRead && onMarkAsRead?.(notification.id)}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.875rem',
        padding: '0.875rem 1rem',
        borderBottom: '1px solid var(--border)',
        backgroundColor: notification.isRead ? 'transparent' : 'rgba(16, 185, 129, 0.06)',
        cursor: notification.isRead ? 'default' : 'pointer',
        transition: 'background 0.2s'
      }}
    >
      <div style={{ marginTop: 2 }}>{getIcon()}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h5 style={{ fontSize: '0.875rem', fontWeight: notification.isRead ? 500 : 600, color: 'var(--text-main)' }}>
            {notification.title}
          </h5>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {timeAgo(notification.createdAt)}
          </span>
        </div>
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
          {notification.message}
        </p>
      </div>
      {!notification.isRead && (
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: 'var(--primary)',
            boxShadow: '0 0 8px var(--primary)',
            marginTop: 6
          }}
        />
      )}
    </div>
  );
}
