/**
 * Horizontal Layout
 * 
 * Horizontal navigation bar layout
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppFooter } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export interface HorizontalLayoutProps {
  children: React.ReactNode;
  navItems?: Array<{ label: string; href: string }>;
  headerTitle?: string;
  actions?: React.ReactNode;
}

export const HorizontalLayout: React.FC<HorizontalLayoutProps> = ({
  children,
  navItems = [],
  headerTitle,
  actions,
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-950">
      {config.header.enabled && (
        <div className={cn(
          "bg-white dark:bg-gray-900",
          `border-b ${colors.border} dark:${colors.borderDark}`
        )}>
          <AppHeader title={headerTitle} showSidebarToggle={false} actions={actions} />
          {navItems.length > 0 && (
            <nav className={cn(
              "px-2 sm:px-4 overflow-x-auto",
              `border-t ${colors.border} dark:${colors.borderDark}`
            )}>
              <div className="flex space-x-1 min-w-max">
                {navItems.map((item, index) => (
                  <a
                    key={index}
                    href={item.href}
                    className="px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-md transition-colors whitespace-nowrap"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </nav>
          )}
        </div>
      )}
      <main className={cn(
        'flex-1 overflow-y-auto',
        'bg-gray-50 dark:bg-gray-950',
        config.content.padding === 'sm' && 'p-2 sm:p-3',
        config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
        config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
      )}>
        {children}
      </main>
      {config.footer.enabled && <AppFooter />}
    </div>
  );
};

export default HorizontalLayout;

