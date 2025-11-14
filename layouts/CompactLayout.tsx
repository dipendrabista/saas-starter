/**
 * Compact Layout
 * 
 * Mini sidebar layout
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppSidebar, AppHeader, AppFooter } from '@/components/layout';
import { cn } from '@/lib/utils';

export interface CompactLayoutProps {
  children: React.ReactNode;
  sidebarItems?: any[];
  headerTitle?: string;
  actions?: React.ReactNode;
  brand?: {
    logo?: React.ReactNode;
    name?: string;
  };
}

export const CompactLayout: React.FC<CompactLayoutProps> = ({
  children,
  sidebarItems = [],
  headerTitle,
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
          variant="mini"
        />
      )}
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto">
        {config.header.enabled && <AppHeader title={headerTitle} actions={actions} />}
        <main className={cn(
          'flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950',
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

export default CompactLayout;

