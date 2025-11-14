/**
 * Kanban Layout
 * 
 * Kanban board layout with drag-and-drop columns
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppSidebar, AppHeader, AppFooter } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { Plus, MoreVertical } from 'lucide-react';

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  assignee?: string;
  tags?: string[];
}

export interface KanbanColumn {
  id: string;
  title: string;
  cards: KanbanCard[];
  color?: string;
}

export interface KanbanLayoutProps {
  children?: React.ReactNode;
  columns?: KanbanColumn[];
  sidebarItems?: any[];
  headerTitle?: string;
  actions?: React.ReactNode;
}

export const KanbanLayout: React.FC<KanbanLayoutProps> = ({
  children,
  columns = [],
  sidebarItems = [],
  headerTitle,
  actions,
}) => {
  const { config } = useLayout();
  const { colors, scheme } = useColorScheme();

  const defaultColumns: KanbanColumn[] = [
    {
      id: 'todo',
      title: 'To Do',
      color: 'bg-gray-500',
      cards: [
        { id: '1', title: 'Design new feature', description: 'Create mockups for dashboard', assignee: 'JD' },
        { id: '2', title: 'Write documentation', description: 'Document API endpoints', assignee: 'JS' },
      ],
    },
    {
      id: 'in-progress',
      title: 'In Progress',
      color: `${colors.bg}`,
      cards: [
        { id: '3', title: 'Implement authentication', description: 'Add JWT token handling', assignee: 'MJ' },
        { id: '4', title: 'Fix bug #123', description: 'Resolve mobile responsive issue', assignee: 'SW' },
      ],
    },
    {
      id: 'review',
      title: 'In Review',
      color: 'bg-yellow-500',
      cards: [
        { id: '5', title: 'Code review PR #45', description: 'Review new feature implementation', assignee: 'TB' },
      ],
    },
    {
      id: 'done',
      title: 'Done',
      color: 'bg-green-500',
      cards: [
        { id: '6', title: 'Deploy to production', description: 'Release v1.2.0', assignee: 'ED' },
      ],
    },
  ];

  const displayColumns = columns.length > 0 ? columns : defaultColumns;

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 dark:from-gray-950 dark:via-indigo-950/10 dark:to-cyan-950/10">
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'Kanban', logo: '📋' }}
        />
      )}
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto">
        {config.header.enabled && (
          <div className={`bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b-2 ${colors.border} dark:${colors.borderDark} shadow-sm`}>
            <AppHeader title={headerTitle || 'Kanban Board'} actions={actions} />
          </div>
        )}
        <main className={cn(
          'flex-1 overflow-x-auto overflow-y-hidden bg-gray-50 dark:bg-gray-950',
          config.content.padding === 'sm' && 'p-2 sm:p-3',
          config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
          config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
        )}>
          {displayColumns.length > 0 ? (
            <div className="flex space-x-4 h-full pb-4">
              {displayColumns.map((column) => (
                <div
                  key={column.id}
                  className="flex-shrink-0 w-72 bg-white dark:bg-gray-900 rounded-lg shadow-md p-4 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <div className={cn('w-3 h-3 rounded-full', column.color || 'bg-gray-500')}></div>
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100">{column.title}</h3>
                      <span className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 rounded-full">
                        {column.cards.length}
                      </span>
                    </div>
                    <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-3">
                    {column.cards.map((card) => (
                      <div
                        key={card.id}
                        className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:shadow-md transition-shadow cursor-move"
                      >
                        <h4 className="font-medium text-sm text-gray-900 dark:text-gray-100 mb-1">
                          {card.title}
                        </h4>
                        {card.description && (
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                            {card.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between mt-2">
                          {card.assignee && (
                            <div className={`h-6 w-6 rounded-full ${colors.badge} flex items-center justify-center text-white text-xs font-medium`}>
                              {card.assignee}
                            </div>
                          )}
                          {card.tags && card.tags.length > 0 && (
                            <div className="flex space-x-1">
                              {card.tags.slice(0, 2).map((tag, i) => (
                                <span
                                  key={i}
                                  className={`px-1.5 py-0.5 text-xs ${colors.activeDark} rounded`}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    <button className={`w-full p-2 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg hover:${colors.border} dark:hover:${colors.borderDark} transition-colors text-sm text-gray-600 dark:text-gray-400 flex items-center justify-center space-x-1`}>
                      <Plus className="h-4 w-4" />
                      <span>Add card</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            children
          )}
        </main>
        {config.footer.enabled && <AppFooter />}
      </div>
    </div>
  );
};

export default KanbanLayout;

