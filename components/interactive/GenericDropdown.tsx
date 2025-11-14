/**
 * Generic Dropdown Component
 * 
 * Advanced dropdown with search, validation, and theme support
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, Search, Check, AlertCircle, X } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
  description?: string;
  icon?: React.ReactNode;
  group?: string;
}

export interface GenericDropdownProps {
  options: DropdownOption[];
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  groupBy?: string;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'filled' | 'outlined';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onChange?: (value: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onSearch?: (query: string) => void;
}

export default function GenericDropdown({
  options = [],
  value,
  defaultValue,
  placeholder = 'Select an option',
  disabled = false,
  readOnly = false,
  required = false,
  searchable = true,
  clearable = true,
  groupBy,
  validation,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onChange,
  onFocus,
  onBlur,
  onSearch
}: GenericDropdownProps) {
  const [internalValue, setInternalValue] = useState<string>(value || defaultValue || '');
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const currentValue = value !== undefined ? value : internalValue;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-base',
    lg: 'px-5 py-4 text-lg'
  };

  const variantClasses = {
    default: 'border border-gray-300 bg-white',
    filled: 'border-0 bg-gray-100',
    outlined: 'border-2 border-gray-300 bg-transparent'
  };

  const themeClasses = {
    default: 'focus:border-blue-500 focus:ring-blue-500',
    primary: 'focus:border-blue-500 focus:ring-blue-500',
    success: 'focus:border-green-500 focus:ring-green-500',
    warning: 'focus:border-yellow-500 focus:ring-yellow-500',
    error: 'focus:border-red-500 focus:ring-red-500'
  };

  const errorClasses = hasError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '';
  const successClasses = isValid && !hasError && currentValue ? 'border-green-500 focus:border-green-500 focus:ring-green-500' : '';

  const filteredOptions = options.filter(option => {
    if (!searchQuery) return true;
    return option.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
           option.description?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const groupedOptions = groupBy ? 
    filteredOptions.reduce((acc, option) => {
      const group = option.group || 'Other';
      if (!acc[group]) acc[group] = [];
      acc[group].push(option);
      return acc;
    }, {} as Record<string, DropdownOption[]>) :
    { 'All': filteredOptions };

  const selectedOption = options.find(option => option.value === currentValue);

  const handleSelectOption = (optionValue: string) => {
    if (disabled || readOnly) return;

    setInternalValue(optionValue);
    onChange?.(optionValue);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleClear = () => {
    if (disabled || readOnly) return;
    
    setInternalValue('');
    onChange?.('');
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch?.(query);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
        searchRef.current?.focus();
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        setIsOpen(false);
        break;
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev < filteredOptions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev > 0 ? prev - 1 : filteredOptions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
          handleSelectOption(filteredOptions[highlightedIndex].value);
        }
        break;
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const toggleDropdown = () => {
    if (disabled || readOnly) return;
    setIsOpen(!isOpen);
    if (!isOpen) {
      setTimeout(() => searchRef.current?.focus(), 0);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="w-full" ref={containerRef}>
      <div className="relative">
        <div
          className={cn(
            'w-full rounded-lg transition-all duration-200 cursor-pointer',
            'focus:outline-none focus:ring-2 focus:ring-opacity-20',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'read-only:cursor-default',
            sizeClasses[size],
            variantClasses[variant],
            themeClasses[theme],
            errorClasses,
            successClasses,
            className
          )}
          onClick={toggleDropdown}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          tabIndex={disabled ? -1 : 0}
        >
          {/* Selected Value */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              {selectedOption?.icon && (
                <div className="flex-shrink-0">
                  {selectedOption.icon}
                </div>
              )}
              <span className={cn(
                'truncate',
                !selectedOption && 'text-gray-500'
              )}>
                {selectedOption ? selectedOption.label : placeholder}
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Clear Button */}
              {clearable && currentValue && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClear();
                  }}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              
              {/* Dropdown Arrow */}
              <ChevronDown className={cn(
                'h-5 w-5 text-gray-400 transition-transform',
                isOpen && 'rotate-180'
              )} />
            </div>
          </div>

          {/* Validation Icon */}
          {validation && (
            <div className="absolute right-10 top-1/2 -translate-y-1/2">
              {hasError ? (
                <AlertCircle className="h-5 w-5 text-red-500" />
              ) : isValid && currentValue ? (
                <Check className="h-5 w-5 text-green-500" />
              ) : null}
            </div>
          )}
        </div>

        {/* Dropdown */}
        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-hidden">
            {/* Search */}
            {searchable && (
              <div className="p-2 border-b">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    ref={searchRef}
                    type="text"
                    placeholder="Search options..."
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            {/* Options */}
            <div className="max-h-48 overflow-y-auto">
              {Object.entries(groupedOptions).map(([groupName, groupOptions]) => (
                <div key={groupName}>
                  {groupBy && groupName !== 'All' && (
                    <div className="px-3 py-2 text-xs font-semibold text-gray-500 bg-gray-50">
                      {groupName}
                    </div>
                  )}
                  
                  {groupOptions.map((option, index) => {
                    const isSelected = option.value === currentValue;
                    const isHighlighted = filteredOptions.indexOf(option) === highlightedIndex;
                    const isDisabled = option.disabled;

                    return (
                      <div
                        key={option.value}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors',
                          'hover:bg-gray-100',
                          isSelected && 'bg-blue-50',
                          isHighlighted && 'bg-blue-100',
                          isDisabled && 'opacity-50 cursor-not-allowed'
                        )}
                        onClick={() => !isDisabled && handleSelectOption(option.value)}
                      >
                        {/* Icon */}
                        {option.icon && (
                          <div className="flex-shrink-0">
                            {option.icon}
                          </div>
                        )}

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900">{option.label}</div>
                          {option.description && (
                            <div className="text-sm text-gray-500">{option.description}</div>
                          )}
                        </div>

                        {/* Check Icon */}
                        {isSelected && (
                          <Check className="h-4 w-4 text-blue-500" />
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}

              {filteredOptions.length === 0 && (
                <div className="px-3 py-4 text-center text-gray-500 text-sm">
                  No options found
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Validation Message */}
      {validation && validation.message && (
        <div className={cn(
          'mt-1 text-sm flex items-center gap-1',
          hasError ? 'text-red-600' : 'text-green-600'
        )}>
          <AlertCircle className="h-4 w-4" />
          {validation.message}
        </div>
      )}
    </div>
  );
}
