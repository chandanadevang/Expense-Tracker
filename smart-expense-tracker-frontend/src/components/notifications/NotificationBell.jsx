import React, { useState, useRef, useEffect, useContext } from 'react';
import { Bell } from 'lucide-react';
import { NotificationContext } from '../../context/NotificationContext';
import NotificationItem from './NotificationItem';
import { Link } from 'react-router-dom';

export default function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useContext(NotificationContext);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'relative',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          padding: '0.5rem',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-main)'
        }}
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: 2,
              right: 2,
              backgroundColor: 'var(--danger)',
              color: '#ffffff',
              fontSize: '0.6875rem',
              fontWeight: 700,
              width: 18,
              height: 18,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            width: 360,
            maxHeight: 440,
            backgroundColor: '#0d1511',
            borderRadius: 'var(--radius-md)',
            boxShadow: '0 12px 36px rgba(0, 0, 0, 0.85), 0 0 20px rgba(16, 185, 129, 0.15)',
            border: '1px solid var(--border)',
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              padding: '0.75rem 1rem',
              borderBottom: '1px solid var(--border)',
              backgroundColor: '#090e0b',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Notifications</span>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                Mark all as read
              </button>
            )}
          </div>

          <div style={{ overflowY: 'auto', flex: 1 }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                No notifications right now
              </div>
            ) : (
              notifications.slice(0, 6).map((n) => (
                <NotificationItem key={n.id} notification={n} onMarkAsRead={markAsRead} />
              ))
            )}
          </div>

          <div
            style={{
              padding: '0.625rem 1rem',
              borderTop: '1px solid var(--border)',
              textAlign: 'center',
              backgroundColor: '#090e0b'
            }}
          >
            <Link
              to="/notifications"
              onClick={() => setIsOpen(false)}
              style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 500 }}
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
