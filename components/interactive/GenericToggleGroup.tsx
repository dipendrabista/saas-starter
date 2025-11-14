/**
 * Generic Toggle Group Component
 * 
 * Advanced toggle group with validation and theme support
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export interface ToggleOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface GenericToggleGroupProps {
  options: ToggleOption[];
  value?: string | string[];
  defaultValue?: string | string[];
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

export default function GenericToggleGroup({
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
}: GenericToggleGroupProps) {
  const [internalValue, setInternalValue] = useState<string | string[]>(
    value !== undefined ? value : (defaultValue || (multiple ? [] : ''))
  );

  const currentValue = value !== undefined ? value : internalValue;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const sizeClasses = {
    sm: 'text-sm h-8 px-3',
    md: 'text-base h-10 px-4',
    lg: 'text-lg h-12 px-6'
  };

  const variantClasses = {
    default: 'border-gray-300 text-gray-700 hover:bg-gray-50',
    primary: 'border-blue-300 text-blue-700 hover:bg-blue-50',
    success: 'border-green-300 text-green-700 hover:bg-green-50',
    warning: 'border-yellow-300 text-yellow-700 hover:bg-yellow-50',
    error: 'border-red-300 text-red-700 hover:bg-red-50'
  };

  const activeClasses = {
    default: 'bg-gray-900 text-white border-gray-900',
    primary: 'bg-blue-500 text-white border-blue-500',
    success: 'bg-green-500 text-white border-green-500',
    warning: 'bg-yellow-500 text-white border-yellow-500',
    error: 'bg-red-500 text-white border-red-500'
  };

  const errorClasses = hasError ? 'border-red-500 text-red-700' : '';
  const successClasses = isValid && !hasError ? 'border-green-500 text-green-700' : '';

  const isSelected = (optionValue: string) => {
    if (multiple) {
      return Array.isArray(currentValue) && currentValue.includes(optionValue);
    }
    return currentValue === optionValue;
  };

  const handleOptionClick = (option: ToggleOption) => {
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
      {/* Toggle Group */}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = isSelected(option.value);

          return (
            <button
              key={option.value}
              onClick={() => handleOptionClick(option)}
              disabled={disabled || option.disabled}
              className={cn(
                'flex items-center gap-2 border rounded-md transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-opacity-20',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                sizeClasses[size],
                selected ? activeClasses[theme] : variantClasses[theme],
                selected && hasError && 'bg-red-500 text-white border-red-500',
                selected && isValid && !hasError && 'bg-green-500 text-white border-green-500',
                !selected && errorClasses,
                !selected && successClasses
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
