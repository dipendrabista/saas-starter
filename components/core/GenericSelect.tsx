/**
 * Generic Select Component
 * 
 * Advanced select component with search, multi-select, and theming
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Badge } from '@/components/common/Badge';
import { 
  ChevronDown, 
  ChevronUp, 
  Search, 
  X, 
  Check, 
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  description?: string;
  group?: string;
}

export interface GenericSelectProps {
  options: SelectOption[];
  value?: string | number | (string | number)[];
  defaultValue?: string | number | (string | number)[];
  onChange?: (value: string | number | (string | number)[]) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  placeholder?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outlined' | 'filled' | 'minimal';
  theme?: 'default' | 'success' | 'warning' | 'error';
  multiple?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  label?: string;
  helperText?: string;
  errorText?: string;
  successText?: string;
  showValidationIcon?: boolean;
  className?: string;
  selectClassName?: string;
  labelClassName?: string;
  helperClassName?: string;
  errorClassName?: string;
  successClassName?: string;
  maxHeight?: number;
  loading?: boolean;
  emptyText?: string;
  noResultsText?: string;
  autoFocus?: boolean;
  maxTagCount?: number;
  maxTagTextLength?: number;
}

export default function GenericSelect({
  options = [],
  value,
  defaultValue,
  onChange,
  onBlur,
  onFocus,
  placeholder = 'Select an option...',
  disabled = false,
  readonly = false,
  required = false,
  size = 'md',
  variant = 'default',
  theme = 'default',
  multiple = false,
  searchable = false,
  clearable = false,
  label,
  helperText,
  errorText,
  successText,
  showValidationIcon = false,
  className = '',
  selectClassName = '',
  labelClassName = '',
  helperClassName = '',
  errorClassName = '',
  successClassName = '',
  maxHeight = 200,
  loading = false,
  emptyText = 'No options available',
  noResultsText = 'No results found',
  autoFocus = false,
  maxTagCount = 3,
  maxTagTextLength = 20
}: GenericSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const selectRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const hasError = !!errorText;
  const hasSuccess = !!successText && !hasError;
  const isValid = hasSuccess || (showValidationIcon && !hasError && value && (Array.isArray(value) ? value.length > 0 : true));

  // Filter options based on search
  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchValue.toLowerCase()) ||
    option.description?.toLowerCase().includes(searchValue.toLowerCase())
  );

  // Group options
  const groupedOptions = filteredOptions.reduce((groups, option) => {
    const group = option.group || 'default';
    if (!groups[group]) {
      groups[group] = [];
    }
    groups[group].push(option);
    return groups;
  }, {} as Record<string, SelectOption[]>);

  // Get selected options
  const getSelectedOptions = () => {
    if (multiple && Array.isArray(value)) {
      return options.filter(option => value.includes(option.value));
    } else if (!multiple && value !== undefined) {
      return options.filter(option => option.value === value);
    }
    return [];
  };

  const selectedOptions = getSelectedOptions();

  // Handle option selection
  const handleOptionSelect = (option: SelectOption) => {
    if (option.disabled) return;

    if (multiple) {
      const currentValue = Array.isArray(value) ? value : [];
      const isSelected = currentValue.includes(option.value);
      
      let newValue;
      if (isSelected) {
        newValue = currentValue.filter(v => v !== option.value);
      } else {
        newValue = [...currentValue, option.value];
      }
      
      onChange?.(newValue);
    } else {
      onChange?.(option.value);
      setIsOpen(false);
      setSearchValue('');
    }
  };

  // Handle clear
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(multiple ? [] : '');
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
        setFocusedIndex(0);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setFocusedIndex(prev => 
          prev < filteredOptions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex(prev => 
          prev > 0 ? prev - 1 : filteredOptions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < filteredOptions.length) {
          handleOptionSelect(filteredOptions[focusedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setFocusedIndex(-1);
        break;
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setFocusedIndex(-1);
        setSearchValue('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus management
  useEffect(() => {
    if (isOpen && listRef.current && focusedIndex >= 0) {
      const focusedElement = listRef.current.children[focusedIndex] as HTMLElement;
      if (focusedElement) {
        focusedElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [focusedIndex, isOpen]);

  const sizeClasses = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-4 text-base'
  };

  const variantClasses = {
    default: 'border border-gray-300 bg-white',
    outlined: 'border-2 border-gray-300 bg-transparent',
    filled: 'border-0 bg-gray-100',
    minimal: 'border-0 bg-transparent'
  };

  const themeClasses = {
    default: 'text-gray-900',
    success: 'text-green-900 border-green-300 focus:border-green-500 focus:ring-green-500',
    warning: 'text-yellow-900 border-yellow-300 focus:border-yellow-500 focus:ring-yellow-500',
    error: 'text-red-900 border-red-300 focus:border-red-500 focus:ring-red-500'
  };

  const getValidationIcon = () => {
    if (!showValidationIcon) return null;
    
    if (hasError) {
      return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
    
    if (isValid) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    
    return null;
  };

  const renderSelectedValue = () => {
    if (multiple) {
      if (selectedOptions.length === 0) {
        return <span className="text-gray-500">{placeholder}</span>;
      }

      if (selectedOptions.length <= maxTagCount) {
        return (
          <div className="flex flex-wrap gap-1">
            {selectedOptions.map(option => (
              <Badge
                key={option.value}
                variant="secondary"
                className="text-xs"
              >
                {option.label.length > maxTagTextLength 
                  ? `${option.label.substring(0, maxTagTextLength)}...`
                  : option.label
                }
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOptionSelect(option);
                  }}
                  className="ml-1 hover:text-red-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        );
      } else {
        return (
          <div className="flex items-center gap-1">
            <Badge variant="secondary" className="text-xs">
              {selectedOptions[0].label}
            </Badge>
            <span className="text-sm text-gray-500">
              +{selectedOptions.length - 1} more
            </span>
          </div>
        );
      }
    } else {
      if (selectedOptions.length > 0) {
        return (
          <span className="text-gray-900">
            {selectedOptions[0].label}
          </span>
        );
      }
      return <span className="text-gray-500">{placeholder}</span>;
    }
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Label */}
      {label && (
        <label className={cn(
          'block text-sm font-medium text-gray-700 mb-2',
          required && 'after:content-["*"] after:ml-0.5 after:text-red-500',
          labelClassName
        )}>
          {label}
        </label>
      )}

      {/* Select Container */}
      <div className="relative" ref={selectRef}>
        {/* Select Button */}
        <button
          type="button"
          ref={inputRef}
          className={cn(
            'w-full rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-left',
            sizeClasses[size],
            variantClasses[variant],
            themeClasses[theme],
            disabled && 'opacity-50 cursor-not-allowed',
            readonly && 'cursor-default',
            hasError && 'border-red-300 focus:border-red-500 focus:ring-red-500',
            hasSuccess && 'border-green-300 focus:border-green-500 focus:ring-green-500',
            selectClassName
          )}
          disabled={disabled || readonly}
          onClick={() => !disabled && !readonly && setIsOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          autoFocus={autoFocus}
        >
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              {renderSelectedValue()}
            </div>
            
            <div className="flex items-center gap-1 ml-2">
              {/* Clear Button */}
              {clearable && selectedOptions.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              
              {/* Validation Icon */}
              {getValidationIcon()}
              
              {/* Dropdown Arrow */}
              {isOpen ? (
                <ChevronUp className="h-4 w-4 text-gray-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-400" />
              )}
            </div>
          </div>
        </button>

        {/* Dropdown */}
        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
            {/* Search Input */}
            {searchable && (
              <div className="p-2 border-b border-gray-200">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    ref={inputRef}
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    placeholder="Search options..."
                    className="pl-10"
                    size="sm"
                  />
                </div>
              </div>
            )}

            {/* Options List */}
            <div
              ref={listRef}
              className="max-h-60 overflow-y-auto"
              style={{ maxHeight: `${maxHeight}px` }}
            >
              {loading ? (
                <div className="p-4 text-center text-gray-500">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mx-auto"></div>
                  <span className="ml-2">Loading...</span>
                </div>
              ) : filteredOptions.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  {searchValue ? noResultsText : emptyText}
                </div>
              ) : (
                Object.entries(groupedOptions).map(([groupName, groupOptions]) => (
                  <div key={groupName}>
                    {/* Group Header */}
                    {groupName !== 'default' && (
                      <div className="px-3 py-2 text-xs font-medium text-gray-500 bg-gray-50 border-b border-gray-200">
                        {groupName}
                      </div>
                    )}
                    
                    {/* Group Options */}
                    {groupOptions.map((option, index) => {
                      const isSelected = multiple 
                        ? Array.isArray(value) && value.includes(option.value)
                        : value === option.value;
                      const isFocused = focusedIndex === filteredOptions.indexOf(option);
                      
                      return (
                        <button
                          key={option.value}
                          type="button"
                          className={cn(
                            'w-full px-3 py-2 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none',
                            isSelected && 'bg-blue-50 text-blue-900',
                            isFocused && 'bg-gray-100',
                            option.disabled && 'opacity-50 cursor-not-allowed'
                          )}
                          disabled={option.disabled}
                          onClick={() => handleOptionSelect(option)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {option.icon && (
                                <div className="h-4 w-4 text-gray-400">
                                  {option.icon}
                                </div>
                              )}
                              <div>
                                <div className="text-sm font-medium">
                                  {option.label}
                                </div>
                                {option.description && (
                                  <div className="text-xs text-gray-500">
                                    {option.description}
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {isSelected && (
                              <Check className="h-4 w-4 text-blue-600" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Helper Text */}
      {helperText && !hasError && !hasSuccess && (
        <p className={cn(
          'mt-2 text-sm text-gray-600',
          helperClassName
        )}>
          {helperText}
        </p>
      )}

      {/* Error Text */}
      {hasError && (
        <p className={cn(
          'mt-2 text-sm text-red-600',
          errorClassName
        )}>
          {errorText}
        </p>
      )}

      {/* Success Text */}
      {hasSuccess && (
        <p className={cn(
          'mt-2 text-sm text-green-600',
          successClassName
        )}>
          {successText}
        </p>
      )}
    </div>
  );
}
