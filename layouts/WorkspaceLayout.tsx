/**
 * Workspace Layout
 * 
 * Multi-section tabs layout
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppSidebar, AppHeader, AppFooter } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export interface WorkspaceTab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  content: React.ReactNode;
}

export interface WorkspaceLayoutProps {
  children?: React.ReactNode;
  tabs?: WorkspaceTab[];
  sidebarItems?: any[];
  headerTitle?: string;
  actions?: React.ReactNode;
}

export const WorkspaceLayout: React.FC<WorkspaceLayoutProps> = ({
  children,
  tabs = [],
  sidebarItems = [],
  headerTitle,
  actions,
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [activeTab, setActiveTab] = useState(tabs[0]?.id || '');

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'Workspace', logo: '💼' }}
        />
      )}
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto">
        {config.header.enabled && <AppHeader title={headerTitle} actions={actions} />}
        {tabs.length > 0 && (
          <div className={cn(
            "bg-white dark:bg-gray-900 overflow-x-auto",
            `border-b ${colors.border} dark:${colors.borderDark}`
          )}>
            <div className="flex space-x-1 px-2 sm:px-4 min-w-max">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap',
                    activeTab === tab.id
                      ? `${colors.border} ${colors.text} dark:${colors.textDark} border-b-2`
                      : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                  )}
                >
                  {tab.icon && <span>{tab.icon}</span>}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <main className={cn(
          'flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950',
          config.content.padding === 'sm' && 'p-2 sm:p-3',
          config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
          config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
        )}>
          {tabs.length > 0 ? (
            tabs.find(tab => tab.id === activeTab)?.content || children
          ) : (
            children
          )}
        </main>
        {config.footer.enabled && <AppFooter />}
      </div>
    </div>
  );
};

export default WorkspaceLayout;

