/**
 * Data Grid Layout
 * 
 * Advanced data grid with sorting, filtering, pagination, and bulk actions
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppSidebar, AppHeader, AppFooter, PageHeader } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { Search, Filter, Download, MoreHorizontal, ArrowUpDown, ChevronLeft, ChevronRight, CheckSquare, Square } from 'lucide-react';

export interface DataGridLayoutProps {
  children?: React.ReactNode;
  sidebarItems?: any[];
  headerTitle?: string;
  headerLogo?: React.ReactNode;
  pageTitle?: string;
  pageDescription?: string;
  breadcrumbs?: Array<{ label: string; href?: string; icon?: React.ReactNode }>;
  actions?: React.ReactNode;
  columns?: Array<{
    key: string;
    label: string;
    sortable?: boolean;
    filterable?: boolean;
    width?: string;
    render?: (value: any, row: any) => React.ReactNode;
  }>;
  rows?: any[];
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange?: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
  };
  selection?: {
    enabled: boolean;
    selectedRows?: string[];
    onSelectionChange?: (selectedIds: string[]) => void;
  };
  bulkActions?: Array<{
    label: string;
    action: (selectedIds: string[]) => void;
    icon?: React.ReactNode;
    variant?: 'default' | 'danger';
  }>;
  filters?: Array<{
    key: string;
    label: string;
    type: 'text' | 'select' | 'date';
    options?: Array<{ label: string; value: string }>;
  }>;
}

export const DataGridLayout: React.FC<DataGridLayoutProps> = ({
  children,
  sidebarItems = [],
  headerTitle,
  headerLogo,
  pageTitle,
  pageDescription,
  breadcrumbs,
  actions,
  columns = [],
  rows = [],
  pagination,
  selection = { enabled: false },
  bulkActions = [],
  filters = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selectedRows, setSelectedRows] = useState<string[]>(selection.selectedRows || []);
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [showFilters, setShowFilters] = useState(false);

  const handleSort = (columnKey: string) => {
    if (sortColumn === columnKey) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };

  const handleSelectAll = () => {
    if (selectedRows.length === rows.length) {
      setSelectedRows([]);
      selection.onSelectionChange?.([]);
    } else {
      const allIds = rows.map((row: any) => row.id || row[columns[0]?.key]);
      setSelectedRows(allIds);
      selection.onSelectionChange?.(allIds);
    }
  };

  const handleSelectRow = (rowId: string) => {
    const newSelected = selectedRows.includes(rowId)
      ? selectedRows.filter(id => id !== rowId)
      : [...selectedRows, rowId];
    setSelectedRows(newSelected);
    selection.onSelectionChange?.(newSelected);
  };

  const filteredRows = rows.filter((row: any) => {
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      return columns.some(col => {
        const value = row[col.key];
        return value?.toString().toLowerCase().includes(searchLower);
      });
    }
    return true;
  });

  const sortedRows = [...filteredRows].sort((a: any, b: any) => {
    if (!sortColumn) return 0;
    const aVal = a[sortColumn];
    const bVal = b[sortColumn];
    const modifier = sortDirection === 'asc' ? 1 : -1;
    if (aVal < bVal) return -1 * modifier;
    if (aVal > bVal) return 1 * modifier;
    return 0;
  });

  const currentPage = pagination?.page || 1;
  const pageSize = pagination?.pageSize || 10;
  const totalPages = Math.ceil((pagination?.total || sortedRows.length) / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedRows = sortedRows.slice(startIndex, startIndex + pageSize);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'Data Grid' }}
        />
      )}
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto">
        {config.header.enabled && (
          <AppHeader 
            title={headerTitle || 'Data Grid'} 
            logo={headerLogo}
            actions={actions}
          />
        )}
        <main className={cn(
          'flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950',
        )}>
          {pageTitle && (
            <PageHeader
              title={pageTitle}
              description={pageDescription}
              breadcrumbs={breadcrumbs}
            />
          )}
          <div className={cn(
            config.content.padding === 'sm' && 'p-2 sm:p-3',
            config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
            config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
            !config.content.padding && 'p-6'
          )}>
            {children || (
              <div className="space-y-4">
                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex-1 flex items-center space-x-2 max-w-md">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                      />
                    </div>
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                      className={cn(
                        "px-4 py-2 border rounded-lg text-sm font-medium transition-colors flex items-center space-x-2",
                        showFilters
                          ? "bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-400"
                          : "bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                      )}
                    >
                      <Filter className="h-4 w-4" />
                      <span>Filters</span>
                    </button>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="px-4 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center space-x-2">
                      <Download className="h-4 w-4" />
                      <span>Export</span>
                    </button>
                  </div>
                </div>

                {/* Bulk Actions */}
                {selection.enabled && selectedRows.length > 0 && (
                  <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                        {selectedRows.length} selected
                      </span>
                      {bulkActions.map((action, i) => (
                        <button
                          key={i}
                          onClick={() => action.action(selectedRows)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2",
                            action.variant === 'danger'
                              ? "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30"
                              : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                          )}
                        >
                          {action.icon}
                          <span>{action.label}</span>
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => {
                        setSelectedRows([]);
                        selection.onSelectionChange?.([]);
                      }}
                      className="text-sm text-blue-700 dark:text-blue-400 hover:underline"
                    >
                      Clear selection
                    </button>
                  </div>
                )}

                {/* Filters Panel */}
                {showFilters && filters.length > 0 && (
                  <div className="p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {filters.map((filter) => (
                        <div key={filter.key}>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            {filter.label}
                          </label>
                          {filter.type === 'text' && (
                            <input
                              type="text"
                              value={activeFilters[filter.key] || ''}
                              onChange={(e) => setActiveFilters({ ...activeFilters, [filter.key]: e.target.value })}
                              className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                            />
                          )}
                          {filter.type === 'select' && filter.options && (
                            <select
                              value={activeFilters[filter.key] || ''}
                              onChange={(e) => setActiveFilters({ ...activeFilters, [filter.key]: e.target.value })}
                              className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                            >
                              <option value="">All</option>
                              {filter.options.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                              ))}
                            </select>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Data Table */}
                <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className={cn("bg-gray-50 dark:bg-gray-800", `border-b ${colors.border} dark:${colors.borderDark}`)}>
                        <tr>
                          {selection.enabled && (
                            <th className="px-4 py-3 text-left w-12">
                              <button
                                onClick={handleSelectAll}
                                className="flex items-center justify-center"
                              >
                                {selectedRows.length === rows.length ? (
                                  <CheckSquare className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                ) : (
                                  <Square className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                                )}
                              </button>
                            </th>
                          )}
                          {columns.map((column) => (
                            <th
                              key={column.key}
                              className={cn(
                                "px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider",
                                column.sortable && "cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                              )}
                              style={column.width ? { width: column.width } : {}}
                              onClick={() => column.sortable && handleSort(column.key)}
                            >
                              <div className="flex items-center space-x-1">
                                <span>{column.label}</span>
                                {column.sortable && (
                                  <ArrowUpDown className="h-3 w-3 text-gray-400" />
                                )}
                                {sortColumn === column.key && (
                                  <span className="text-blue-600 dark:text-blue-400">
                                    {sortDirection === 'asc' ? '↑' : '↓'}
                                  </span>
                                )}
                              </div>
                            </th>
                          ))}
                          <th className="px-4 py-3 text-right w-12"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                        {paginatedRows.length === 0 ? (
                          <tr>
                            <td
                              colSpan={columns.length + (selection.enabled ? 2 : 1)}
                              className="px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
                            >
                              No data available
                            </td>
                          </tr>
                        ) : (
                          paginatedRows.map((row: any, rowIndex: number) => {
                            const rowId = row.id || row[columns[0]?.key] || rowIndex.toString();
                            const isSelected = selectedRows.includes(rowId);
                            return (
                              <tr
                                key={rowId}
                                className={cn(
                                  "hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors",
                                  isSelected && "bg-blue-50 dark:bg-blue-900/10"
                                )}
                              >
                                {selection.enabled && (
                                  <td className="px-4 py-3">
                                    <button
                                      onClick={() => handleSelectRow(rowId)}
                                      className="flex items-center justify-center"
                                    >
                                      {isSelected ? (
                                        <CheckSquare className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                      ) : (
                                        <Square className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                                      )}
                                    </button>
                                  </td>
                                )}
                                {columns.map((column) => (
                                  <td key={column.key} className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                    {column.render
                                      ? column.render(row[column.key], row)
                                      : String(row[column.key] || '-')}
                                  </td>
                                ))}
                                <td className="px-4 py-3 text-right">
                                  <button className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {pagination && totalPages > 1 && (
                    <div className={cn(
                      "px-4 py-3 flex items-center justify-between border-t",
                      `border-t ${colors.border} dark:${colors.borderDark}`
                    )}>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          Showing {startIndex + 1} to {Math.min(startIndex + pageSize, pagination.total || sortedRows.length)} of {pagination.total || sortedRows.length} results
                        </span>
                        <select
                          value={pageSize}
                          onChange={(e) => pagination.onPageSizeChange?.(Number(e.target.value))}
                          className="px-2 py-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded text-sm text-gray-900 dark:text-gray-100"
                        >
                          <option value="10">10 per page</option>
                          <option value="25">25 per page</option>
                          <option value="50">50 per page</option>
                          <option value="100">100 per page</option>
                        </select>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => pagination.onPageChange?.(currentPage - 1)}
                          disabled={currentPage === 1}
                          className="p-2 border border-gray-300 dark:border-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          Page {currentPage} of {totalPages}
                        </span>
                        <button
                          onClick={() => pagination.onPageChange?.(currentPage + 1)}
                          disabled={currentPage === totalPages}
                          className="p-2 border border-gray-300 dark:border-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
        {config.footer.enabled && <AppFooter />}
      </div>
    </div>
  );
};

export default DataGridLayout;

