/**
 * Minimal Layout
 * 
 * Header only, no sidebar with optional horizontal navigation
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppFooter } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { SidebarItem } from '@/components/layout/AppSidebar';

export interface MinimalLayoutProps {
  children: React.ReactNode;
  headerTitle?: string;
  headerLogo?: React.ReactNode;
  actions?: React.ReactNode;
  navItems?: SidebarItem[];
}

export const MinimalLayout: React.FC<MinimalLayoutProps> = ({
  children,
  headerTitle,
  headerLogo,
  actions,
  navItems = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-950">
      {config.header.enabled && <AppHeader title={headerTitle} logo={headerLogo} showSidebarToggle={false} actions={actions} />}
      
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

      <main className={cn(
        'flex-1 overflow-y-auto',
        'bg-gray-50 dark:bg-gray-950',
        config.content.padding === 'sm' && 'p-2 sm:p-3',
        config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
        config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
      )}>
        <div className={cn(
          'mx-auto',
          config.content.maxWidth && `max-w-${config.content.maxWidth}`
        )}>
          {children}
        </div>
      </main>
      {config.footer.enabled && <AppFooter />}
    </div>
  );
};

export default MinimalLayout;

