/**
 * Layout Controls Component
 * 
 * Controls for profile and notification placement
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { User, Bell } from 'lucide-react';

export const LayoutControls: React.FC = () => {
  const { config, updateConfig } = useLayout();
  const { colors } = useColorScheme();

  const profilePosition = config.header.profilePosition || 'header';
  const notificationPosition = config.header.notificationPosition || 'header';

  const handleProfilePositionChange = (position: 'header' | 'sidebar') => {
    updateConfig({
      header: {
        ...config.header,
        profilePosition: position,
      },
    });
  };

  const handleNotificationPositionChange = (position: 'header' | 'sidebar') => {
    updateConfig({
      header: {
        ...config.header,
        notificationPosition: position,
      },
    });
  };

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
        Layout Controls
      </h3>
      
      {/* Profile Position */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <User className="h-3.5 w-3.5" />
          Profile Position
        </label>
        <div className="flex gap-2">
          <button
            onClick={() => handleProfilePositionChange('header')}
            className={cn(
              'flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-all',
              profilePosition === 'header'
                ? cn(colors.bg, 'text-white shadow-md')
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            Header (Top Right)
          </button>
          <button
            onClick={() => handleProfilePositionChange('sidebar')}
            className={cn(
              'flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-all',
              profilePosition === 'sidebar'
                ? cn(colors.bg, 'text-white shadow-md')
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            Sidebar (Bottom Left)
          </button>
        </div>
      </div>

      {/* Notification Position */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <Bell className="h-3.5 w-3.5" />
          Notification Position
        </label>
        <div className="flex gap-2">
          <button
            onClick={() => handleNotificationPositionChange('header')}
            className={cn(
              'flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-all',
              notificationPosition === 'header'
                ? cn(colors.bg, 'text-white shadow-md')
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            Header (Top Right)
          </button>
          <button
            onClick={() => handleNotificationPositionChange('sidebar')}
            className={cn(
              'flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-all',
              notificationPosition === 'sidebar'
                ? cn(colors.bg, 'text-white shadow-md')
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            Sidebar (Bottom Left)
          </button>
        </div>
      </div>
    </div>
  );
};

export default LayoutControls;

