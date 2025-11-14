/**
 * Generic Segmented Control Component
 * 
 * Advanced segmented control with validation and theme support
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export interface SegmentedOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface GenericSegmentedControlProps {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  multiple?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  validation?: {
    isValid: boolean;
    message?: string;
  };
  className?: string;
  onChange?: (value: string | string[]) => void;
}

export default function GenericSegmentedControl({
  options = [],
  value,
  defaultValue,
  disabled = false,
  multiple = false,
  size = 'md',
  variant = 'default',
  theme = 'default',
  validation,
  className,
  onChange
}: GenericSegmentedControlProps) {
  const [internalValue, setInternalValue] = useState<string | string[]>(
    value !== undefined ? value : (defaultValue || (multiple ? [] : ''))
  );

  const currentValue = value !== undefined ? value : internalValue;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const sizeClasses = {
    sm: 'text-sm h-8',
    md: 'text-base h-10',
    lg: 'text-lg h-12'
  };

  const variantClasses = {
    default: 'bg-gray-100',
    primary: 'bg-blue-100',
    success: 'bg-green-100',
    warning: 'bg-yellow-100',
    error: 'bg-red-100'
  };

  const activeClasses = {
    default: 'bg-white text-gray-900 shadow-sm',
    primary: 'bg-blue-500 text-white',
    success: 'bg-green-500 text-white',
    warning: 'bg-yellow-500 text-white',
    error: 'bg-red-500 text-white'
  };

  const errorClasses = hasError ? 'bg-red-100' : '';
  const successClasses = isValid && !hasError ? 'bg-green-100' : '';

  const isSelected = (optionValue: string) => {
    if (multiple) {
      return Array.isArray(currentValue) && currentValue.includes(optionValue);
    }
    return currentValue === optionValue;
  };

  const handleOptionClick = (option: SegmentedOption) => {
    if (disabled || option.disabled) return;

    if (multiple) {
      const current = Array.isArray(currentValue) ? currentValue : [];
      const newValue = current.includes(option.value)
        ? current.filter(v => v !== option.value)
        : [...current, option.value];
      
      setInternalValue(newValue);
      onChange?.(newValue);
    } else {
      setInternalValue(option.value);
      onChange?.(option.value);
    }
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Segmented Control */}
      <div
        className={cn(
          'inline-flex rounded-lg p-1 transition-colors',
          variantClasses[theme],
          errorClasses,
          successClasses,
          disabled && 'opacity-50'
        )}
      >
        {options.map((option, index) => {
          const selected = isSelected(option.value);
          const isFirst = index === 0;
          const isLast = index === options.length - 1;

          return (
            <button
              key={option.value}
              onClick={() => handleOptionClick(option)}
              disabled={disabled || option.disabled}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-md transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-opacity-20',
                'disabled:cursor-not-allowed',
                sizeClasses[size],
                selected && activeClasses[theme],
                !selected && 'text-gray-600 hover:text-gray-900',
                !isFirst && 'ml-1',
                isFirst && 'rounded-l-md',
                isLast && 'rounded-r-md',
                selected && hasError && 'bg-red-500 text-white',
                selected && isValid && !hasError && 'bg-green-500 text-white'
              )}
            >
              {/* Icon */}
              {option.icon && (
                <div className="flex-shrink-0">
                  {option.icon}
                </div>
              )}

              {/* Label */}
              <span className="font-medium">{option.label}</span>
            </button>
          );
        })}
      </div>

      {/* Validation Message */}
      {validation && validation.message && (
        <div className={cn(
          'mt-2 text-sm flex items-center gap-1',
          hasError ? 'text-red-600' : 'text-green-600'
        )}>
          <AlertCircle className="h-4 w-4" />
          {validation.message}
        </div>
      )}
    </div>
  );
}
