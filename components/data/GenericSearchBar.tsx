/**
 * Generic Search Bar Component
 * 
 * An advanced search bar with filters and suggestions
 */

import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Filter, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SearchSuggestion {
  id: string;
  text: string;
  category?: string;
  icon?: React.ReactNode;
}

export interface GenericSearchBarProps {
  value?: string;
  placeholder?: string;
  suggestions?: SearchSuggestion[];
  showFilters?: boolean;
  showTrending?: boolean;
  trendingSearches?: string[];
  onSearch?: (query: string) => void;
  onSuggestionClick?: (suggestion: SearchSuggestion) => void;
  onFilterChange?: (filters: Record<string, any>) => void;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'rounded';
  className?: string;
}

export const GenericSearchBar: React.FC<GenericSearchBarProps> = ({
  value: controlledValue,
  placeholder = 'Search...',
  suggestions = [],
  showFilters = false,
  showTrending = false,
  trendingSearches = [],
  onSearch,
  onSuggestionClick,
  onFilterChange,
  size = 'md',
  variant = 'default',
  className,
}) => {
  const [query, setQuery] = useState(controlledValue || '');
  const [isFocused, setIsFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: {
      input: 'h-8 px-3 text-sm',
      dropdown: 'top-9 text-sm',
    },
    md: {
      input: 'h-10 px-4 text-base',
      dropdown: 'top-11 text-base',
    },
    lg: {
      input: 'h-12 px-5 text-lg',
      dropdown: 'top-13 text-lg',
    },
  };

  const variantClasses = {
    default: 'border border-gray-300 rounded-md',
    minimal: 'border-0 border-b-2 border-gray-300 rounded-none',
    rounded: 'border border-gray-300 rounded-full',
  };

  const filteredSuggestions = suggestions.filter(suggestion =>
    query && suggestion.text.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (controlledValue !== undefined) {
      setQuery(controlledValue);
    }
  }, [controlledValue]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch?.(query.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (filteredSuggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < filteredSuggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && filteredSuggestions[selectedIndex]) {
          handleSuggestionClick(filteredSuggestions[selectedIndex]);
        } else {
          handleSubmit(e as any);
        }
        break;
      case 'Escape':
        setIsFocused(false);
        break;
    }
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.text);
    onSuggestionClick?.(suggestion);
    onSearch?.(suggestion.text);
    setIsFocused(false);
  };

  const handleClear = () => {
    setQuery('');
    onSearch?.('');
    inputRef.current?.focus();
  };

  return (
    <div className={cn('relative w-full', className)} ref={dropdownRef}>
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={cn(
              'w-full pl-10 pr-10 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500',
              sizeClasses[size].input,
              variantClasses[variant]
            )}
          />

          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          )}

          {showFilters && (
            <button
              type="button"
              className="absolute inset-y-0 right-8 flex items-center pr-3 text-gray-400 hover:text-gray-600"
            >
              <Filter className="h-5 w-5" />
            </button>
          )}
        </div>
      </form>

      {/* Dropdown */}
      {isFocused && (filteredSuggestions.length > 0 || showTrending) && (
        <div
          className={cn(
            'absolute left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-50',
            sizeClasses[size].dropdown
          )}
        >
          {filteredSuggestions.length > 0 && (
            <div className="py-2">
              {filteredSuggestions.map((suggestion, index) => (
                <button
                  key={suggestion.id}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className={cn(
                    'w-full flex items-center space-x-3 px-4 py-2 text-left hover:bg-gray-100 transition-colors',
                    selectedIndex === index && 'bg-blue-50'
                  )}
                >
                  {suggestion.icon && <span>{suggestion.icon}</span>}
                  <div className="flex-1 min-w-0">
                    <div className="text-gray-900">{suggestion.text}</div>
                    {suggestion.category && (
                      <div className="text-xs text-gray-500">{suggestion.category}</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {showTrending && trendingSearches.length > 0 && filteredSuggestions.length === 0 && (
            <div className="py-2 border-t border-gray-200">
              <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">
                Trending Searches
              </div>
              {trendingSearches.map((trend, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setQuery(trend);
                    onSearch?.(trend);
                    setIsFocused(false);
                  }}
                  className="w-full flex items-center space-x-2 px-4 py-2 text-left hover:bg-gray-100 transition-colors"
                >
                  <TrendingUp className="h-4 w-4 text-orange-500" />
                  <span className="text-gray-700">{trend}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GenericSearchBar;
