/**
 * Table Layout
 * 
 * Data table focused layout
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppSidebar, AppHeader, AppFooter, PageHeader } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { Search, Filter, Download, MoreVertical, ChevronDown, ChevronUp } from 'lucide-react';

export interface TableColumn {
  id: string;
  label: string;
  sortable?: boolean;
}

export interface TableRow {
  id: string;
  [key: string]: any;
}

export interface TableLayoutProps {
  children?: React.ReactNode;
  columns?: TableColumn[];
  data?: TableRow[];
  sidebarItems?: any[];
  headerTitle?: string;
  pageTitle?: string;
  actions?: React.ReactNode;
}

export const TableLayout: React.FC<TableLayoutProps> = ({
  children,
  columns = [],
  data = [],
  sidebarItems = [],
  headerTitle,
  pageTitle = 'Data Table',
  actions,
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [searchQuery, setSearchQuery] = useState('');

  const defaultColumns: TableColumn[] = [
    { id: 'name', label: 'Name', sortable: true },
    { id: 'email', label: 'Email', sortable: true },
    { id: 'role', label: 'Role', sortable: true },
    { id: 'status', label: 'Status', sortable: true },
    { id: 'actions', label: 'Actions', sortable: false },
  ];

  const defaultData: TableRow[] = [
    { id: '1', name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active' },
    { id: '3', name: 'Mike Johnson', email: 'mike@example.com', role: 'Moderator', status: 'Inactive' },
    { id: '4', name: 'Sarah Wilson', email: 'sarah@example.com', role: 'User', status: 'Active' },
    { id: '5', name: 'Tom Brown', email: 'tom@example.com', role: 'User', status: 'Pending' },
  ];

  const displayColumns = columns.length > 0 ? columns : defaultColumns;
  const displayData = data.length > 0 ? data : defaultData;

  const handleSort = (columnId: string) => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnId);
      setSortDirection('asc');
    }
  };

  const filteredData = displayData.filter((row) =>
    Object.values(row).some((value) =>
      String(value).toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'Table', logo: '📊' }}
        />
      )}
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto">
        {config.header.enabled && (
          <AppHeader title={headerTitle} actions={actions} />
        )}
        <main className={cn(
          'flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950',
          config.content.padding === 'sm' && 'p-2 sm:p-3',
          config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
          config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
        )}>
          <PageHeader
            title={pageTitle}
            description="Manage and organize your data efficiently"
            actions={actions}
          />

          {/* Toolbar */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-4 mb-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  className={`w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 ${colors.ring}`}
                />
              </div>
              <div className="flex items-center space-x-2">
                <button className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm flex items-center space-x-2">
                  <Filter className="h-4 w-4" />
                  <span>Filter</span>
                </button>
                <button className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm flex items-center space-x-2">
                  <Download className="h-4 w-4" />
                  <span>Export</span>
                </button>
              </div>
            </div>
          </div>

          {/* Table */}
          {displayColumns.length > 0 && filteredData.length > 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                    <tr>
                      {displayColumns.map((column) => (
                        <th
                          key={column.id}
                          className={cn(
                            'px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider',
                            column.sortable && 'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700'
                          )}
                          onClick={() => column.sortable && handleSort(column.id)}
                        >
                          <div className="flex items-center space-x-2">
                            <span>{column.label}</span>
                            {column.sortable && sortColumn === column.id && (
                              sortDirection === 'asc' ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                    {filteredData.map((row) => (
                      <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        {displayColumns.map((column) => (
                          <td
                            key={column.id}
                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100"
                          >
                            {column.id === 'status' ? (
                              <span
                                className={cn(
                                  'px-2 py-1 text-xs font-medium rounded-full',
                                  row[column.id] === 'Active'
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                    : row[column.id] === 'Inactive'
                                    ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                )}
                              >
                                {row[column.id]}
                              </span>
                            ) : column.id === 'actions' ? (
                              <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                                <MoreVertical className="h-4 w-4" />
                              </button>
                            ) : (
                              row[column.id]
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Showing {filteredData.length} of {displayData.length} results
                </p>
                <div className="flex items-center space-x-2">
                  <button className="px-3 py-1 border border-gray-300 dark:border-gray-700 rounded text-sm">
                    Previous
                  </button>
                  <button className="px-3 py-1 border border-gray-300 dark:border-gray-700 rounded text-sm">
                    Next
                  </button>
                </div>
              </div>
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

export default TableLayout;

