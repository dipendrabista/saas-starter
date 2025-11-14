/**
 * Dashboard Pro Layout
 * 
 * Analytics-heavy dashboard layout
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppSidebar, AppHeader, AppFooter, PageHeader } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export interface DashboardProLayoutProps {
  children: React.ReactNode;
  sidebarItems?: any[];
  headerTitle?: string;
  headerLogo?: React.ReactNode;
  pageTitle?: string;
  pageDescription?: string;
  breadcrumbs?: Array<{ label: string; href?: string; icon?: React.ReactNode }>;
  actions?: React.ReactNode;
  showSearch?: boolean;
  onSearch?: (query: string) => void;
}

export const DashboardProLayout: React.FC<DashboardProLayoutProps> = ({
  children,
  sidebarItems = [],
  headerTitle,
  headerLogo,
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
          brand={{ name: 'Dashboard Pro', logo: '📊' }}
        />
      )}
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto">
        {config.header.enabled && (
          <div className={cn(
            "bg-white dark:bg-gray-900",
            `border-b ${colors.border} dark:${colors.borderDark}`
          )}>
            <AppHeader 
              title={headerTitle} 
              logo={headerLogo}
              actions={actions}
              showSearch={showSearch}
              onSearch={onSearch}
            />
            {/* Analytics toolbar */}
            <div className={cn(
              "px-2 sm:px-4 py-2 bg-gray-50 dark:bg-gray-800 overflow-x-auto",
              `border-b ${colors.border} dark:${colors.borderDark}`
            )}>
              <div className="flex items-center space-x-2 sm:space-x-4 text-xs sm:text-sm min-w-max">
                <button className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100">
                  Today
                </button>
                <button className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100">
                  Week
                </button>
                <button className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100">
                  Month
                </button>
                <button className={`${colors.text} dark:${colors.textDark} font-medium`}>
                  Year
                </button>
                <div className="h-4 w-px bg-gray-300 dark:bg-gray-700 mx-2"></div>
                <button className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100">
                  Custom Range
                </button>
              </div>
            </div>
          </div>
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

export default DashboardProLayout;

