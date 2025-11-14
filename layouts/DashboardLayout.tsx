/**
 * Dashboard Layout
 * 
 * Comprehensive dashboard layout with breadcrumbs and page header
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppSidebar, AppHeader, AppFooter, PageHeader, Breadcrumbs } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export interface DashboardLayoutProps {
  children: React.ReactNode;
  sidebarItems?: any[];
  headerTitle?: string;
  pageTitle?: string;
  pageDescription?: string;
  breadcrumbs?: Array<{ label: string; href?: string; icon?: React.ReactNode }>;
  actions?: React.ReactNode;
  showSearch?: boolean;
  onSearch?: (query: string) => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  sidebarItems = [],
  headerTitle,
  pageTitle,
  pageDescription,
  breadcrumbs,
  actions,
  showSearch = true,
  onSearch,
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'Dashboard', logo: '📊' }}
        />
      )}
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto">
        {config.header.enabled && (
          <AppHeader 
            title={headerTitle} 
            actions={actions}
            showSearch={showSearch}
            onSearch={onSearch}
          />
        )}
        <main className={cn(
          'flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950',
          config.content.padding === 'sm' && 'p-2 sm:p-3',
          config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
          config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
        )}>
          {pageTitle && (
            <PageHeader
              title={pageTitle}
              description={pageDescription}
              breadcrumbs={breadcrumbs}
            />
          )}
          {children}
        </main>
        {config.footer.enabled && <AppFooter />}
      </div>
    </div>
  );
};

export default DashboardLayout;

