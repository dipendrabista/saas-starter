'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Filter, SortAsc } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SearchFilter {
  id: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'number';
  options?: { value: string; label: string }[];
  placeholder?: string;
}

export interface GenericSearchInputProps {
  value?: string;
  onChange?: (value: string) => void;
  onSearch?: (query: string) => void;
  placeholder?: string;
  disabled?: boolean;
  showFilters?: boolean;
  filters?: SearchFilter[];
  onFilterChange?: (filters: Record<string, any>) => void;
  showSort?: boolean;
  sortOptions?: { value: string; label: string }[];
  onSortChange?: (sortBy: string) => void;
  suggestions?: string[];
  onSuggestionSelect?: (suggestion: string) => void;
  clearable?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function GenericSearchInput({
  value = '',
  onChange,
  onSearch,
  placeholder = 'Search...',
  disabled = false,
  showFilters = false,
  filters = [],
  onFilterChange,
  showSort = false,
  sortOptions = [],
  onSortChange,
  suggestions = [],
  onSuggestionSelect,
  clearable = true,
  className,
  size = 'md'
}: GenericSearchInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [sortBy, setSortBy] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-base',
    lg: 'h-12 px-4 text-lg'
  };

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange?.(newValue);
    setShowSuggestions(newValue.length > 0 && suggestions.length > 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearch?.(value);
      setShowSuggestions(false);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const handleClear = () => {
    onChange?.('');
    onSearch?.('');
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleSuggestionClick = (suggestion: string) => {
    onChange?.(suggestion);
    onSuggestionSelect?.(suggestion);
    setShowSuggestions(false);
    onSearch?.(suggestion);
  };

  const handleFilterChange = (filterId: string, filterValue: any) => {
    const newFilters = { ...activeFilters, [filterId]: filterValue };
    setActiveFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const handleSortChange = (newSortBy: string) => {
    setSortBy(newSortBy);
    onSortChange?.(newSortBy);
  };

  const hasActiveFilters = Object.values(activeFilters).some(value => value !== '' && value !== null && value !== undefined);

  return (
    <div className={cn('relative', className)}>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className={cn('text-gray-400', iconSizes[size])} />
        </div>
        
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            'w-full pl-10 pr-20 border rounded-lg transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-primary/20',
            'disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed',
            isFocused ? 'border-primary' : 'border-gray-300',
            sizeClasses[size]
          )}
        />

        <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-3">
          {clearable && value && (
            <button
              type="button"
              onClick={handleClear}
              className={cn(
                'text-gray-400 hover:text-gray-600 transition-colors',
                iconSizes[size]
              )}
            >
              <X className={iconSizes[size]} />
            </button>
          )}
          
          {showFilters && (
            <button
              type="button"
              className={cn(
                'text-gray-400 hover:text-gray-600 transition-colors',
                hasActiveFilters && 'text-primary',
                iconSizes[size]
              )}
            >
              <Filter className={iconSizes[size]} />
            </button>
          )}
          
          {showSort && sortOptions.length > 0 && (
            <button
              type="button"
              className={cn(
                'text-gray-400 hover:text-gray-600 transition-colors',
                sortBy && 'text-primary',
                iconSizes[size]
              )}
            >
              <SortAsc className={iconSizes[size]} />
            </button>
          )}
        </div>
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
        >
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => handleSuggestionClick(suggestion)}
              className="w-full px-4 py-2 text-left hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg"
            >
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-gray-400" />
                <span className="text-sm">{suggestion}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Filters Panel */}
      {showFilters && filters.length > 0 && (
        <div className="absolute z-40 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Filters</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filters.map((filter) => (
              <div key={filter.id}>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  {filter.label}
                </label>
                {filter.type === 'text' && (
                  <input
                    type="text"
                    placeholder={filter.placeholder}
                    value={activeFilters[filter.id] || ''}
                    onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                )}
                {filter.type === 'select' && filter.options && (
                  <select
                    value={activeFilters[filter.id] || ''}
                    onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">All</option>
                    {filter.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                )}
                {filter.type === 'date' && (
                  <input
                    type="date"
                    value={activeFilters[filter.id] || ''}
                    onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                )}
                {filter.type === 'number' && (
                  <input
                    type="number"
                    placeholder={filter.placeholder}
                    value={activeFilters[filter.id] || ''}
                    onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sort Panel */}
      {showSort && sortOptions.length > 0 && (
        <div className="absolute z-40 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Sort By</h4>
          <div className="space-y-2">
            {sortOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleSortChange(option.value)}
                className={cn(
                  'w-full text-left px-3 py-2 text-sm rounded-md transition-colors',
                  sortBy === option.value
                    ? 'bg-primary text-white'
                    : 'hover:bg-gray-50'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
