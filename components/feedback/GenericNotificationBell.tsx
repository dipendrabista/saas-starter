/**
 * Generic Notification Bell Component
 * 
 * A notification bell component with badge count
 */

import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time?: string;
  read?: boolean;
  icon?: React.ReactNode;
  action?: () => void;
}

export interface GenericNotificationBellProps {
  notifications: NotificationItem[];
  unreadCount?: number;
  onNotificationClick?: (notification: NotificationItem) => void;
  onMarkAllRead?: () => void;
  onClearAll?: () => void;
  showDropdown?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'badge';
  className?: string;
}

export const GenericNotificationBell: React.FC<GenericNotificationBellProps> = ({
  notifications = [],
  unreadCount,
  onNotificationClick,
  onMarkAllRead,
  onClearAll,
  showDropdown = true,
  size = 'md',
  variant = 'default',
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState<NotificationItem[]>(
    notifications.filter(n => !n.read)
  );
  const dropdownRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: {
      bell: 'h-8 w-8',
      icon: 'h-4 w-4',
      badge: 'h-4 w-4 text-xs',
      dropdown: 'w-80',
      item: 'p-3 text-sm',
    },
    md: {
      bell: 'h-10 w-10',
      icon: 'h-5 w-5',
      badge: 'h-5 w-5 text-xs',
      dropdown: 'w-96',
      item: 'p-4 text-base',
    },
    lg: {
      bell: 'h-12 w-12',
      icon: 'h-6 w-6',
      badge: 'h-6 w-6 text-sm',
      dropdown: 'w-[420px]',
      item: 'p-5 text-lg',
    },
  };

  const variantClasses = {
    default: 'bg-gray-100 hover:bg-gray-200',
    minimal: 'bg-transparent hover:bg-gray-100',
    badge: 'bg-blue-600 text-white hover:bg-blue-700',
  };

  const actualUnreadCount = unreadCount ?? unreadNotifications.length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notification: NotificationItem) => {
    onNotificationClick?.(notification);
    setIsOpen(false);
  };

  const handleMarkAllRead = () => {
    setUnreadNotifications([]);
    onMarkAllRead?.();
  };

  const handleClearAll = () => {
    setUnreadNotifications([]);
    onClearAll?.();
  };

  return (
    <div className={cn('relative inline-block', className)} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'relative flex items-center justify-center rounded-full transition-colors',
          sizeClasses[size].bell,
          variantClasses[variant]
        )}
      >
        <Bell className={sizeClasses[size].icon} />
        {actualUnreadCount > 0 && (
          <span
            className={cn(
              'absolute -top-1 -right-1 flex items-center justify-center rounded-full bg-red-500 text-white font-bold',
              sizeClasses[size].badge
            )}
          >
            {actualUnreadCount > 99 ? '99+' : actualUnreadCount}
          </span>
        )}
      </button>

      {isOpen && showDropdown && (
        <div
          className={cn(
            'absolute right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50',
            sizeClasses[size].dropdown,
            'max-h-96 overflow-y-auto'
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Notifications</h3>
            <div className="flex items-center space-x-2">
              {actualUnreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Mark all read
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          {/* Notifications List */}
          <div className="divide-y divide-gray-200">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Bell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No notifications</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={cn(
                    'cursor-pointer transition-colors',
                    sizeClasses[size].item,
                    !notification.read && 'bg-blue-50',
                    'hover:bg-gray-50'
                  )}
                >
                  <div className="flex items-start space-x-3">
                    {notification.icon && (
                      <div className="flex-shrink-0 mt-1">{notification.icon}</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <p className={cn(
                          'font-medium text-gray-900',
                          !notification.read && 'font-semibold'
                        )}>
                          {notification.title}
                        </p>
                        {!notification.read && (
                          <div className="h-2 w-2 bg-blue-600 rounded-full flex-shrink-0 mt-2" />
                        )}
                      </div>
                      <p className="text-gray-600 mt-1">{notification.message}</p>
                      {notification.time && (
                        <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GenericNotificationBell;
