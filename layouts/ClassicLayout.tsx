/**
 * Classic Layout
 * 
 * Traditional sidebar + header layout
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppSidebar, AppHeader, AppFooter } from '@/components/layout';
import { cn } from '@/lib/utils';

export interface ClassicLayoutProps {
  children: React.ReactNode;
  sidebarItems?: any[];
  headerTitle?: string;
  headerLogo?: React.ReactNode;
  actions?: React.ReactNode;
  brand?: {
    logo?: React.ReactNode;
    name?: string;
  };
}

export const ClassicLayout: React.FC<ClassicLayoutProps> = ({
  children,
  sidebarItems = [],
  headerTitle,
  headerLogo,
  actions,
  brand,
}) => {
  const { config } = useLayout();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={brand || { name: 'App', logo: '🚀' }}
        />
      )}
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto bg-gray-50 dark:bg-gray-950">
        {config.header.enabled && (
          <AppHeader title={headerTitle} logo={headerLogo} actions={actions} />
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
    </div>
  );
};

export default ClassicLayout;

