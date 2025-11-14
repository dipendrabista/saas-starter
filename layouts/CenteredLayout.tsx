/**
 * Centered Layout
 * 
 * Centered content layout with horizontal navigation
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { SidebarItem } from '@/components/layout/AppSidebar';

export interface CenteredLayoutProps {
  children: React.ReactNode;
  headerTitle?: string;
  maxWidth?: string;
  actions?: React.ReactNode;
  navItems?: SidebarItem[];
}

export const CenteredLayout: React.FC<CenteredLayoutProps> = ({
  children,
  headerTitle,
  maxWidth = '7xl',
  actions,
  navItems = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();

  // Map maxWidth prop to Tailwind classes
  const maxWidthClasses: Record<string, string> = {
    'sm': 'max-w-sm',
    'md': 'max-w-md',
    'lg': 'max-w-lg',
    'xl': 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
    'full': 'max-w-full',
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-950">
      {config.header.enabled && <AppHeader title={headerTitle} showSidebarToggle={false} actions={actions} />}
      
      {/* Horizontal Navigation */}
      {navItems.length > 0 && (
        <nav className={cn(
          'bg-white dark:bg-gray-900',
          `border-b-2 ${colors.border} dark:${colors.borderDark}`,
          'sticky top-0 z-30 shadow-sm'
        )}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center space-x-1 overflow-x-auto py-2">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href || '#'}
                  onClick={item.onClick}
                  className={cn(
                    'flex items-center space-x-2 px-3 sm:px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap',
                    item.active
                      ? colors.active
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800'
                  )}
                >
                  {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={cn('px-2 py-0.5 text-xs text-white rounded-full', colors.badge)}>
                      {item.badge}
                    </span>
                  )}
                </a>
              ))}
            </div>
          </div>
        </nav>
      )}

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 xl:px-12 bg-gray-50 dark:bg-gray-950">
        <div className={cn(
          'w-full',
          maxWidthClasses[maxWidth] || maxWidthClasses['7xl'],
          config.content.padding === 'sm' && 'py-2',
          config.content.padding === 'md' && 'py-3 sm:py-4',
          config.content.padding === 'lg' && 'py-4 sm:py-6',
        )}>
          <div className={cn(
            "bg-white dark:bg-gray-900 rounded-lg shadow-lg p-4 sm:p-6 lg:p-8 xl:p-10",
            `border ${colors.border} dark:${colors.borderDark}`
          )}>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default CenteredLayout;

