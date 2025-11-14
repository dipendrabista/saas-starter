/**
 * Generic Data Table Component
 * 
 * Advanced data table with sorting, filtering, pagination, and more
 */

'use client';

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Badge } from '@/components/common/Badge';
import { 
  ChevronUp,
  ChevronDown,
  Search,
  Filter,
  Download,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  Check,
  Square,
  CheckSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Column<T = any> {
  key: string;
  title: string;
  dataIndex?: keyof T;
  render?: (value: any, record: T, index: number) => React.ReactNode;
  sorter?: boolean | ((a: T, b: T) => number);
  filterable?: boolean;
  filterType?: 'text' | 'select' | 'date' | 'number';
  filterOptions?: Array<{ label: string; value: any }>;
  width?: number | string;
  fixed?: 'left' | 'right';
  align?: 'left' | 'center' | 'right';
  ellipsis?: boolean;
  resizable?: boolean;
  sortable?: boolean;
}

export interface GenericDataTableProps<T = any> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  pagination?: {
    current: number;
    pageSize: number;
    total: number;
    showSizeChanger?: boolean;
    showQuickJumper?: boolean;
    showTotal?: (total: number, range: [number, number]) => string;
  };
  rowSelection?: {
    type: 'checkbox' | 'radio';
    selectedRowKeys: React.Key[];
    onChange: (selectedRowKeys: React.Key[], selectedRows: T[]) => void;
    getCheckboxProps?: (record: T) => { disabled?: boolean };
  };
  expandable?: {
    expandedRowKeys: React.Key[];
    onExpandedRowsChange: (expandedRowKeys: React.Key[]) => void;
    expandedRowRender: (record: T, index: number) => React.ReactNode;
    expandIcon?: (props: { expanded: boolean; onExpand: () => void; record: T }) => React.ReactNode;
  };
  scroll?: {
    x?: number | string;
    y?: number | string;
  };
  size?: 'small' | 'middle' | 'large';
  bordered?: boolean;
  striped?: boolean;
  hoverable?: boolean;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  onRow?: (record: T, index: number) => {
    onClick?: () => void;
    onDoubleClick?: () => void;
    onContextMenu?: () => void;
  };
  actions?: {
    title: string;
    items: Array<{
      key: string;
      label: string;
      icon?: React.ReactNode;
      onClick: (record: T) => void;
      disabled?: (record: T) => boolean;
      danger?: boolean;
    }>;
  };
  exportable?: boolean;
  searchable?: boolean;
  filterable?: boolean;
  onExport?: (data: T[]) => void;
  onSearch?: (value: string) => void;
  onFilter?: (filters: Record<string, any>) => void;
}

export default function GenericDataTable<T = any>({
  data = [],
  columns = [],
  loading = false,
  pagination,
  rowSelection,
  expandable,
  scroll,
  size = 'middle',
  bordered = false,
  striped = false,
  hoverable = true,
  className = '',
  theme = 'default',
  onRow,
  actions,
  exportable = true,
  searchable = true,
  filterable = true,
  onExport,
  onSearch,
  onFilter
}: GenericDataTableProps<T>) {
  const [searchValue, setSearchValue] = useState('');
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: 'asc' | 'desc';
  } | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<React.Key>>(new Set());

  // Filter and search data
  const filteredData = useMemo(() => {
    let result = data;

    // Apply search
    if (searchValue) {
      result = result.filter(record =>
        columns.some(column => {
          const value = column.dataIndex ? record[column.dataIndex] : '';
          return String(value).toLowerCase().includes(searchValue.toLowerCase());
        })
      );
    }

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        result = result.filter(record => {
          const column = columns.find(col => col.key === key);
          if (!column) return true;
          
          const recordValue = column.dataIndex ? record[column.dataIndex] : '';
          return String(recordValue).toLowerCase().includes(String(value).toLowerCase());
        });
      }
    });

    return result;
  }, [data, searchValue, filters, columns]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortConfig) return filteredData;

    return [...filteredData].sort((a, b) => {
      const column = columns.find(col => col.key === sortConfig.key);
      if (!column) return 0;

      const aValue = column.dataIndex ? a[column.dataIndex] : '';
      const bValue = column.dataIndex ? b[column.dataIndex] : '';

      if (column.sorter && typeof column.sorter === 'function') {
        return column.sorter(a, b);
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [filteredData, sortConfig, columns]);

  // Handle sorting
  const handleSort = (columnKey: string) => {
    const column = columns.find(col => col.key === columnKey);
    if (!column?.sortable) return;

    setSortConfig(prev => {
      if (prev?.key === columnKey) {
        return prev.direction === 'asc' 
          ? { key: columnKey, direction: 'desc' }
          : null;
      }
      return { key: columnKey, direction: 'asc' };
    });
  };

  // Handle row selection
  const handleSelectAll = () => {
    if (!rowSelection) return;
    
    const allKeys = sortedData.map((_, index) => index);
    const isAllSelected = allKeys.every(key => rowSelection.selectedRowKeys.includes(key));
    
    if (isAllSelected) {
      rowSelection.onChange([], []);
    } else {
      rowSelection.onChange(allKeys, sortedData);
    }
  };

  const handleSelectRow = (record: T, index: number) => {
    if (!rowSelection) return;
    
    const key = index;
    const isSelected = rowSelection.selectedRowKeys.includes(key);
    
    if (isSelected) {
      const newKeys = rowSelection.selectedRowKeys.filter(k => k !== key);
      const newRows = sortedData.filter((_, i) => newKeys.includes(i));
      rowSelection.onChange(newKeys, newRows);
    } else {
      const newKeys = [...rowSelection.selectedRowKeys, key];
      const newRows = sortedData.filter((_, i) => newKeys.includes(i));
      rowSelection.onChange(newKeys, newRows);
    }
  };

  // Handle expandable rows
  const handleExpand = (index: number) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedRows(newExpanded);
    expandable?.onExpandedRowsChange(Array.from(newExpanded));
  };

  // Theme classes
  const themeClasses = {
    default: 'bg-white border border-gray-200',
    minimal: 'bg-transparent border-0',
    modern: 'bg-white/95 backdrop-blur-sm border border-gray-200/50 shadow-sm',
    dark: 'bg-gray-900 border border-gray-700 text-white'
  };

  const sizeClasses = {
    small: 'text-sm',
    middle: 'text-base',
    large: 'text-lg'
  };

  const getSortIcon = (columnKey: string) => {
    if (!sortConfig || sortConfig.key !== columnKey) {
      return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
    }
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="w-4 h-4 text-blue-600" />
      : <ArrowDown className="w-4 h-4 text-blue-600" />;
  };

  return (
    <div className={cn(
      'w-full rounded-lg overflow-hidden',
      themeClasses[theme],
      className
    )}>
      {/* Header Actions */}
      {(searchable || exportable || filterable) && (
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              {searchable && (
                <div className="relative max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search..."
                    value={searchValue}
                    onChange={(e) => {
                      setSearchValue(e.target.value);
                      onSearch?.(e.target.value);
                    }}
                    className="pl-10"
                  />
                </div>
              )}
              
              {filterable && (
                <Button variant="outline" size="sm">
                  <Filter className="w-4 h-4 mr-2" />
                  Filters
                </Button>
              )}
            </div>
            
            {exportable && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => onExport?.(sortedData)}
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className={cn(
          'w-full',
          sizeClasses[size],
          bordered && 'border-collapse'
        )}>
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {/* Row Selection Column */}
              {rowSelection && (
                <th className="px-4 py-3 text-left">
                  <button
                    onClick={handleSelectAll}
                    className="flex items-center justify-center"
                  >
                    {sortedData.length > 0 && sortedData.every((_, index) => 
                      rowSelection.selectedRowKeys.includes(index)
                    ) ? (
                      <CheckSquare className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Square className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                </th>
              )}
              
              {/* Expandable Column */}
              {expandable && (
                <th className="px-4 py-3 text-left w-12"></th>
              )}
              
              {/* Data Columns */}
              {columns.map(column => (
                <th
                  key={column.key}
                  className={cn(
                    'px-4 py-3 text-left font-medium text-gray-700',
                    column.align === 'center' && 'text-center',
                    column.align === 'right' && 'text-right',
                    column.sortable && 'cursor-pointer hover:bg-gray-100'
                  )}
                  style={{ width: column.width }}
                  onClick={() => column.sortable && handleSort(column.key)}
                >
                  <div className="flex items-center gap-2">
                    <span>{column.title}</span>
                    {column.sortable && getSortIcon(column.key)}
                  </div>
                </th>
              ))}
              
              {/* Actions Column */}
              {actions && (
                <th className="px-4 py-3 text-left w-20">Actions</th>
              )}
            </tr>
          </thead>
          
          <tbody>
            {loading ? (
              <tr>
                <td 
                  colSpan={columns.length + (rowSelection ? 1 : 0) + (expandable ? 1 : 0) + (actions ? 1 : 0)}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    Loading...
                  </div>
                </td>
              </tr>
            ) : sortedData.length === 0 ? (
              <tr>
                <td 
                  colSpan={columns.length + (rowSelection ? 1 : 0) + (expandable ? 1 : 0) + (actions ? 1 : 0)}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  No data available
                </td>
              </tr>
            ) : (
              sortedData.map((record, index) => (
                <React.Fragment key={index}>
                  <tr
                    className={cn(
                      'border-b border-gray-100',
                      striped && index % 2 === 0 && 'bg-gray-50',
                      hoverable && 'hover:bg-gray-50',
                      rowSelection?.selectedRowKeys.includes(index) && 'bg-blue-50'
                    )}
                    onClick={() => onRow?.(record, index)?.onClick?.()}
                    onDoubleClick={() => onRow?.(record, index)?.onDoubleClick?.()}
                    onContextMenu={() => onRow?.(record, index)?.onContextMenu?.()}
                  >
                    {/* Row Selection Cell */}
                    {rowSelection && (
                      <td className="px-4 py-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectRow(record, index);
                          }}
                          className="flex items-center justify-center"
                        >
                          {rowSelection.selectedRowKeys.includes(index) ? (
                            <CheckSquare className="w-4 h-4 text-blue-600" />
                          ) : (
                            <Square className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                      </td>
                    )}
                    
                    {/* Expandable Cell */}
                    {expandable && (
                      <td className="px-4 py-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExpand(index);
                          }}
                          className="flex items-center justify-center"
                        >
                          {expandedRows.has(index) ? (
                            <ChevronDown className="w-4 h-4 text-gray-600" />
                          ) : (
                            <ChevronUp className="w-4 h-4 text-gray-600" />
                          )}
                        </button>
                      </td>
                    )}
                    
                    {/* Data Cells */}
                    {columns.map(column => (
                      <td
                        key={column.key}
                        className={cn(
                          'px-4 py-3',
                          column.align === 'center' && 'text-center',
                          column.align === 'right' && 'text-right',
                          column.ellipsis && 'truncate'
                        )}
                      >
                        {column.render 
                          ? column.render(
                              column.dataIndex ? record[column.dataIndex] : null,
                              record,
                              index
                            )
                          : column.dataIndex 
                            ? (() => {
                                const value = record[column.dataIndex];
                                if (value === null || value === undefined) return '';
                                if (typeof value === 'object') return JSON.stringify(value);
                                return String(value);
                              })()
                            : ''
                        }
                      </td>
                    ))}
                    
                    {/* Actions Cell */}
                    {actions && (
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {actions.items.map(action => (
                            <Button
                              key={action.key}
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                action.onClick(record);
                              }}
                              disabled={action.disabled?.(record)}
                              className={cn(
                                action.danger && 'text-red-600 hover:text-red-700'
                              )}
                            >
                              {action.icon}
                            </Button>
                          ))}
                        </div>
                      </td>
                    )}
                  </tr>
                  
                  {/* Expanded Row */}
                  {expandable && expandedRows.has(index) && (
                    <tr>
                      <td 
                        colSpan={columns.length + (rowSelection ? 1 : 0) + (expandable ? 1 : 0) + (actions ? 1 : 0)}
                        className="px-4 py-3 bg-gray-50"
                      >
                        {expandable.expandedRowRender(record, index)}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && (
        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              {pagination.showTotal 
                ? pagination.showTotal(
                    pagination.total,
                    [pagination.current * pagination.pageSize - pagination.pageSize + 1, pagination.current * pagination.pageSize]
                  )
                : `Showing ${pagination.current * pagination.pageSize - pagination.pageSize + 1} to ${Math.min(pagination.current * pagination.pageSize, pagination.total)} of ${pagination.total} entries`
              }
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={pagination.current === 1}>
                Previous
              </Button>
              
              <span className="text-sm text-gray-700">
                Page {pagination.current} of {Math.ceil(pagination.total / pagination.pageSize)}
              </span>
              
              <Button variant="outline" size="sm" disabled={pagination.current >= Math.ceil(pagination.total / pagination.pageSize)}>
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
