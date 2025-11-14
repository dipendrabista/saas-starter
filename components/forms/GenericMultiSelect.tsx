/**
 * Generic Multi Select Component
 * 
 * A flexible multi-select component with customizable styling
 */

import React, { forwardRef, useState, useRef, useEffect } from 'react';
import { ChevronDown, X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MultiSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface GenericMultiSelectProps {
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  onValueChange?: (value: string[]) => void;
  label?: string;
  error?: string;
  helperText?: string;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'filled';
  disabled?: boolean;
  required?: boolean;
  className?: string;
  searchable?: boolean;
  clearable?: boolean;
  maxDisplayed?: number;
  showSelectAll?: boolean;
  showClearAll?: boolean;
}

export const GenericMultiSelect = forwardRef<HTMLDivElement, GenericMultiSelectProps>(
  ({
    options,
    value,
    defaultValue = [],
    onChange,
    onValueChange,
    label,
    error,
    helperText,
    placeholder = 'Select options',
    size = 'md',
    variant = 'default',
    disabled = false,
    required = false,
    className,
    searchable = false,
    clearable = true,
    maxDisplayed = 3,
    showSelectAll = true,
    showClearAll = true,
  }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [internalValue, setInternalValue] = useState<string[]>(
      value !== undefined ? value : defaultValue
    );
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const currentValue = value !== undefined ? value : internalValue;

    const sizeClasses = {
      sm: {
        input: 'h-8 px-3 text-sm',
        label: 'text-sm',
        helper: 'text-xs',
        option: 'px-3 py-2 text-sm',
        tag: 'text-xs px-2 py-1',
      },
      md: {
        input: 'h-10 px-3 text-base',
        label: 'text-sm',
        helper: 'text-sm',
        option: 'px-3 py-2 text-base',
        tag: 'text-sm px-2 py-1',
      },
      lg: {
        input: 'h-12 px-4 text-lg',
        label: 'text-base',
        helper: 'text-base',
        option: 'px-4 py-3 text-lg',
        tag: 'text-base px-3 py-1',
      },
    };

    const variantClasses = {
      default: 'border border-gray-300 bg-white focus:border-blue-500 focus:ring-blue-500',
      outline: 'border-2 border-gray-300 bg-transparent focus:border-blue-500 focus:ring-blue-500',
      filled: 'border-0 bg-gray-100 focus:bg-white focus:ring-2 focus:ring-blue-500',
    };

    const filteredOptions = options.filter(option =>
      option.label.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const selectedOptions = options.filter(option => currentValue.includes(option.value));

    const handleToggle = (optionValue: string) => {
      if (disabled) return;
      
      const newValue = currentValue.includes(optionValue)
        ? currentValue.filter(v => v !== optionValue)
        : [...currentValue, optionValue];
      
      setInternalValue(newValue);
      onChange?.(newValue);
      onValueChange?.(newValue);
    };

    const handleSelectAll = () => {
      if (disabled) return;
      
      const allValues = filteredOptions.map(option => option.value);
      const newValue = [...new Set([...currentValue, ...allValues])];
      
      setInternalValue(newValue);
      onChange?.(newValue);
      onValueChange?.(newValue);
    };

    const handleClearAll = () => {
      if (disabled) return;
      
      setInternalValue([]);
      onChange?.([]);
      onValueChange?.([]);
    };

    const handleRemove = (optionValue: string) => {
      if (disabled) return;
      
      const newValue = currentValue.filter(v => v !== optionValue);
      setInternalValue(newValue);
      onChange?.(newValue);
      onValueChange?.(newValue);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const renderTags = () => {
      if (selectedOptions.length === 0) return null;

      const displayOptions = selectedOptions.slice(0, maxDisplayed);
      const remainingCount = selectedOptions.length - maxDisplayed;

      return (
        <div className="flex flex-wrap gap-1">
          {displayOptions.map(option => (
            <span
              key={option.value}
              className={cn(
                'inline-flex items-center bg-blue-100 text-blue-800 rounded-md',
                sizeClasses[size].tag
              )}
            >
              {option.icon && <span className="mr-1">{option.icon}</span>}
              {option.label}
              {clearable && (
                <button
                  onClick={() => handleRemove(option.value)}
                  className="ml-1 hover:bg-blue-200 rounded-full p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </span>
          ))}
          {remainingCount > 0 && (
            <span className={cn(
              'inline-flex items-center bg-gray-100 text-gray-600 rounded-md',
              sizeClasses[size].tag
            )}>
              +{remainingCount} more
            </span>
          )}
        </div>
      );
    };

    return (
      <div ref={ref} className={cn('w-full', className)}>
        {label && (
          <label className={cn(
            'block font-medium text-gray-700 mb-2',
            sizeClasses[size].label,
            error && 'text-red-600'
          )}>
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        
        <div className="relative" ref={dropdownRef}>
          <div
            onClick={() => !disabled && setIsOpen(!isOpen)}
            className={cn(
              'w-full rounded-md transition-colors duration-200 cursor-pointer',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              sizeClasses[size].input,
              variantClasses[variant],
              error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
              'flex items-center justify-between'
            )}
          >
            <div className="flex-1 min-w-0">
              {selectedOptions.length === 0 ? (
                <span className="text-gray-400">{placeholder}</span>
              ) : (
                renderTags()
              )}
            </div>
            <ChevronDown className={cn(
              'h-4 w-4 text-gray-400 transition-transform duration-200',
              isOpen && 'rotate-180'
            )} />
          </div>
          
          {isOpen && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-60 overflow-y-auto">
              {searchable && (
                <div className="p-2 border-b border-gray-200">
                  <input
                    ref={inputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search options..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onKeyDown={handleKeyDown}
                  />
                </div>
              )}
              
              {(showSelectAll || showClearAll) && (
                <div className="p-2 border-b border-gray-200 flex space-x-2">
                  {showSelectAll && (
                    <button
                      onClick={handleSelectAll}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      Select All
                    </button>
                  )}
                  {showClearAll && (
                    <button
                      onClick={handleClearAll}
                      className="text-sm text-red-600 hover:text-red-800"
                    >
                      Clear All
                    </button>
                  )}
                </div>
              )}
              
              <div className="py-1">
                {filteredOptions.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-gray-500">
                    No options found
                  </div>
                ) : (
                  filteredOptions.map(option => (
                    <button
                      key={option.value}
                      onClick={() => handleToggle(option.value)}
                      disabled={option.disabled}
                      className={cn(
                        'w-full flex items-center px-3 py-2 text-left hover:bg-gray-100 transition-colors',
                        'disabled:opacity-50 disabled:cursor-not-allowed',
                        sizeClasses[size].option
                      )}
                    >
                      <div className="flex items-center flex-1 min-w-0">
                        {option.icon && (
                          <span className="mr-2 flex-shrink-0">{option.icon}</span>
                        )}
                        <span className="flex-1 truncate">{option.label}</span>
                        {currentValue.includes(option.value) && (
                          <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        
        {(error || helperText) && (
          <div className="mt-2">
            {error && (
              <p className={cn('text-red-600', sizeClasses[size].helper)}>
                {error}
              </p>
            )}
            {helperText && !error && (
              <p className={cn('text-gray-500', sizeClasses[size].helper)}>
                {helperText}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }
);

GenericMultiSelect.displayName = 'GenericMultiSelect';

export default GenericMultiSelect;