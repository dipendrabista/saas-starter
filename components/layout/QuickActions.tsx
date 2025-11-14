/**
 * Quick Actions Component
 * 
 * Common actions toolbar
 */

'use client';

import React, { useState } from 'react';
import { Zap, ChevronUp, ChevronDown } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export const QuickActions: React.FC<{ className?: string }> = ({ className }) => {
  const { config, toggleSidebar, toggleFooter, setTheme } = useLayout();
  const { colors } = useColorScheme();
  const [isExpanded, setIsExpanded] = useState(false);

  const actions = [
    {
      label: 'Toggle Sidebar',
      action: toggleSidebar,
      icon: '📊',
      active: config.sidebar.enabled,
    },
    {
      label: 'Toggle Footer',
      action: toggleFooter,
      icon: '📄',
      active: config.footer.enabled,
    },
    {
      label: 'Toggle Dark Mode',
      action: () => setTheme(config.theme.mode === 'dark' ? 'light' : 'dark'),
      icon: config.theme.mode === 'dark' ? '🌙' : '☀️',
      active: config.theme.mode === 'dark',
    },
  ];

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className={cn(
          'fixed bottom-80 right-4 z-50 p-3 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700',
          'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors',
          className
        )}
        title="Quick Actions"
      >
        <Zap className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className={cn(
      'fixed bottom-4 right-4 z-50 bg-white dark:bg-gray-900 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-2',
      className
    )}>
      <div className="flex items-center justify-between mb-2 px-2">
        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Quick Actions</span>
        <button
          onClick={() => setIsExpanded(false)}
          className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-1">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={action.action}
            className={cn(
              'w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors text-left',
              action.active
                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            )}
          >
            <span className="text-lg">{action.icon}</span>
            <span className="flex-1">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

