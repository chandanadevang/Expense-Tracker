import React, { useContext } from 'react';
import { NotificationContext } from '../context/NotificationContext';
import NotificationItem from '../components/notifications/NotificationItem';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import { Bell, CheckCheck } from 'lucide-react';

export default function Notifications() {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } =
    useContext(NotificationContext);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications & Alerts</h1>
          <p className="page-subtitle">Budget threshold breaches, upcoming bills, and system notices</p>
        </div>

        {unreadCount > 0 && (
          <Button variant="outline" icon={CheckCheck} onClick={markAllAsRead}>
            Mark All as Read ({unreadCount})
          </Button>
        )}
      </div>

      {loading && notifications.length === 0 ? (
        <Loader message="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You are completely caught up! We will alert you when budgets approach limits or bills are due."
        />
      ) : (
        <div className="card" style={{ padding: 0 }}>
          {notifications.map((n) => (
            <NotificationItem key={n.id} notification={n} onMarkAsRead={markAsRead} />
          ))}
        </div>
      )}
    </div>
  );
}
