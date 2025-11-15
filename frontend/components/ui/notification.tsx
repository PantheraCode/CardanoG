'use client';

import { useEffect, useRef } from 'react';
import { useNotificationStore } from '@/stores/notification-store';
import type { Notification, NotificationType } from '@/stores/notification-store';

const notificationStyles: Record<
  NotificationType,
  { bg: string; border: string; icon: string; textColor: string }
> = {
  success: {
    bg: 'bg-green-50 dark:bg-green-900/20',
    border: 'border-green-500',
    icon: '✓',
    textColor: 'text-green-800 dark:text-green-200',
  },
  error: {
    bg: 'bg-red-50 dark:bg-red-900/20',
    border: 'border-red-500',
    icon: '✕',
    textColor: 'text-red-800 dark:text-red-200',
  },
  warning: {
    bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    border: 'border-yellow-500',
    icon: '⚠',
    textColor: 'text-yellow-800 dark:text-yellow-200',
  },
  info: {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-500',
    icon: 'ℹ',
    textColor: 'text-blue-800 dark:text-blue-200',
  },
};

function NotificationItem({ notification }: { notification: Notification }) {
  const { removeNotification } = useNotificationStore();
  const styles = notificationStyles[notification.type];
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Auto-dismiss after duration
  useEffect(() => {
    if (notification.duration) {
      timeoutRef.current = setTimeout(() => {
        removeNotification(notification.id);
      }, notification.duration);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [notification.id, notification.duration, removeNotification]);

  return (
    <div
      className={`${styles.bg} ${styles.border} border-l-4 p-4 rounded-lg shadow-lg mb-3 animate-slide-in-right transition-all duration-300`}
      role="alert"
      aria-live={notification.type === 'error' ? 'assertive' : 'polite'}
      aria-atomic="true"
    >
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <span className={`text-xl font-bold ${styles.textColor}`} aria-hidden="true">
            {styles.icon}
          </span>
        </div>
        <div className="ml-3 flex-1">
          <p className={`text-sm font-medium ${styles.textColor}`} role="heading" aria-level={2}>
            {notification.title}
          </p>
          <p className="mt-1 text-sm text-gray-700 dark:text-muted-foreground">
            {notification.message}
          </p>
        </div>
        <button
          onClick={() => {
            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current);
            }
            removeNotification(notification.id);
          }}
          className="ml-3 flex-shrink-0 text-muted-foreground hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          aria-label="Dismiss notification"
        >
          <span className="text-xl">×</span>
        </button>
      </div>
    </div>
  );
}

export function NotificationContainer() {
  const { notifications } = useNotificationStore();

  if (notifications.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-50 w-full max-w-md space-y-2"
      aria-live="polite"
      aria-atomic="true"
    >
      {notifications.map((notification) => (
        <NotificationItem key={notification.id} notification={notification} />
      ))}
    </div>
  );
}
