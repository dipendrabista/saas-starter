/**
 * Generic Filter Bar Component
 * 
 * A filter and sort bar component
 */

import React, { useState } from 'react';
import { Filter, X, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FilterOption {
  id: string;
  label: string;
  value: string;
  icon?: React.ReactNode;
}

export interface SortOption {
  id: string;
  label: string;
  value: string;
  direction?: 'asc' | 'desc';
}

export interface GenericFilterBarProps {
  filters?: FilterOption[][];
  sortOptions?: SortOption[];
  activeFilters?: Record<string, string[]>;
  activeSort?: string;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  onSortChange?: (sort: string) => void;
  onClearAll?: () => void;
  showClearAll?: boolean;
  variant?: 'default' | 'minimal' | 'pills';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const GenericFilterBar: React.FC<GenericFilterBarProps> = ({
  filters = [],
  sortOptions = [],
  activeFilters = {},
  activeSort,
  onFilterChange,
  onSortChange,
  onClearAll,
  showClearAll = true,
  variant = 'default',
  size = 'md',
  className,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [internalFilters, setInternalFilters] = useState<Record<string, string[]>>(activeFilters);
  const [internalSort, setInternalSort] = useState(activeSort || '');

  const sizeClasses = {
    sm: {
      button: 'h-8 px-3 text-xs',
      filter: 'px-2 py-1 text-xs',
    },
    md: {
      button: 'h-10 px-4 text-sm',
      filter: 'px-3 py-1.5 text-sm',
    },
    lg: {
      button: 'h-12 px-6 text-base',
      filter: 'px-4 py-2 text-base',
    },
  };

  const handleFilterToggle = (filterGroupId: string, filterValue: string) => {
    const newFilters = { ...internalFilters };
    if (!newFilters[filterGroupId]) {
      newFilters[filterGroupId] = [];
    }

    if (newFilters[filterGroupId].includes(filterValue)) {
      newFilters[filterGroupId] = newFilters[filterGroupId].filter(v => v !== filterValue);
    } else {
      newFilters[filterGroupId].push(filterValue);
    }

    setInternalFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const handleSortChange = (sortValue: string) => {
    setInternalSort(sortValue);
    onSortChange?.(sortValue);
  };

  const handleClearAll = () => {
    setInternalFilters({});
    setInternalSort('');
    onFilterChange?.({});
    onSortChange?.('');
    onClearAll?.();
  };

  const activeFilterCount = Object.values(internalFilters).flat().length;
  const hasActiveFilters = activeFilterCount > 0 || internalSort !== '';

  return (
    <div className={cn('w-full space-y-4', className)}>
      {/* Filter Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={cn(
              'flex items-center space-x-2 border border-gray-300 rounded-md transition-colors',
              sizeClasses[size].button,
              isExpanded && 'bg-blue-50 border-blue-500'
            )}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="bg-blue-600 text-white rounded-full px-2 py-0.5 text-xs">
                {activeFilterCount}
              </span>
            )}
          </button>

          {sortOptions.length > 0 && (
            <select
              value={internalSort}
              onChange={(e) => handleSortChange(e.target.value)}
              className={cn(
                'border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500',
                sizeClasses[size].button
              )}
            >
              <option value="">Sort by</option>
              {sortOptions.map((option) => (
                <option key={option.id} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}

          {hasActiveFilters && showClearAll && (
            <button
              onClick={handleClearAll}
              className={cn(
                'flex items-center space-x-1 text-gray-600 hover:text-gray-900 transition-colors',
                sizeClasses[size].button
              )}
            >
              <X className="h-4 w-4" />
              <span>Clear all</span>
            </button>
          )}
        </div>

        {hasActiveFilters && (
          <div className="text-sm text-gray-600">
            {activeFilterCount} filter{activeFilterCount !== 1 ? 's' : ''} active
          </div>
        )}
      </div>

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {Object.entries(internalFilters).map(([groupId, values]) =>
            values.map((value) => {
              const filterGroup = filters.find(g => g.some(f => f.value === value));
              const filter = filterGroup?.find(f => f.value === value);
              return (
                <span
                  key={`${groupId}-${value}`}
                  className={cn(
                    'inline-flex items-center space-x-1 bg-blue-100 text-blue-800 rounded-full font-medium',
                    sizeClasses[size].filter
                  )}
                >
                  <span>{filter?.label || value}</span>
                  <button
                    onClick={() => handleFilterToggle(groupId, value)}
                    className="hover:bg-blue-200 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              );
            })
          )}
        </div>
      )}

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
          <div className="space-y-4">
            {filters.map((filterGroup, groupIndex) => (
              <div key={groupIndex}>
                <div className="text-sm font-medium text-gray-700 mb-2">
                  {filterGroup[0]?.label?.split(':')[0] || `Filter ${groupIndex + 1}`}
                </div>
                <div className="flex flex-wrap gap-2">
                  {filterGroup.map((filter) => {
                    const isActive = internalFilters[filter.id]?.includes(filter.value) || false;
                    return (
                      <button
                        key={filter.id}
                        onClick={() => handleFilterToggle(filter.id, filter.value)}
                        className={cn(
                          'flex items-center space-x-1 border rounded-md transition-colors',
                          sizeClasses[size].filter,
                          isActive
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        )}
                      >
                        {filter.icon && <span>{filter.icon}</span>}
                        <span>{filter.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GenericFilterBar;
