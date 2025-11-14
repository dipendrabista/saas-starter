/**
 * Generic Toggle Component
 * 
 * Advanced toggle with validation and theme support
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Check, AlertCircle } from 'lucide-react';

export interface GenericToggleProps {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  label?: string;
  description?: string;
  showIcon?: boolean;
  required?: boolean;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onChange?: (checked: boolean) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export default function GenericToggle({
  checked,
  defaultChecked = false,
  disabled = false,
  readonly = false,
  label,
  description,
  showIcon = false,
  required = false,
  validation,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onChange,
  onFocus,
  onBlur
}: GenericToggleProps) {
  const [internalChecked, setInternalChecked] = useState(checked !== undefined ? checked : defaultChecked);
  const [isFocused, setIsFocused] = useState(false);

  const currentChecked = checked !== undefined ? checked : internalChecked;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const sizeClasses = {
    sm: 'h-5 w-9',
    md: 'h-6 w-11',
    lg: 'h-7 w-12'
  };

  const thumbSizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };

  const variantClasses = {
    default: currentChecked ? 'bg-blue-500' : 'bg-gray-300',
    primary: currentChecked ? 'bg-blue-500' : 'bg-gray-300',
    success: currentChecked ? 'bg-green-500' : 'bg-gray-300',
    warning: currentChecked ? 'bg-yellow-500' : 'bg-gray-300',
    error: currentChecked ? 'bg-red-500' : 'bg-gray-300'
  };

  const errorClasses = hasError ? 'bg-red-500' : '';
  const successClasses = isValid && !hasError && currentChecked ? 'bg-green-500' : '';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newChecked = e.target.checked;
    setInternalChecked(newChecked);
    onChange?.(newChecked);
  };

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  return (
    <div className={cn('flex items-start gap-3', className)}>
      <div className="relative">
        <input
          type="checkbox"
          checked={currentChecked}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          readOnly={readonly}
          required={required}
          className="sr-only"
        />
        
        <div
          className={cn(
            'relative inline-flex rounded-full transition-colors cursor-pointer',
            'focus:outline-none focus:ring-2 focus:ring-opacity-20',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'readonly:cursor-default',
            sizeClasses[size],
            variantClasses[theme],
            errorClasses,
            successClasses,
            isFocused && 'ring-2 ring-blue-500 ring-opacity-20'
          )}
        >
          {/* Toggle Track */}
          <div className={cn(
            'absolute inset-0 rounded-full transition-colors',
            currentChecked ? 'bg-opacity-100' : 'bg-opacity-50'
          )} />
          
          {/* Toggle Thumb */}
          <div
            className={cn(
              'relative rounded-full bg-white shadow-md transition-transform',
              thumbSizeClasses[size],
              currentChecked ? 'translate-x-5' : 'translate-x-0'
            )}
          >
            {/* Icon */}
            {showIcon && currentChecked && (
              <Check className={cn(
                'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-blue-500',
                size === 'sm' ? 'h-3 w-3' : size === 'md' ? 'h-4 w-4' : 'h-5 w-5'
              )} />
            )}
          </div>
        </div>
      </div>

      {/* Label and Description */}
      {(label || description) && (
        <div className="flex-1">
          {label && (
            <label className={cn(
              'block text-sm font-medium cursor-pointer',
              disabled ? 'text-gray-400' : 'text-gray-900'
            )}>
              {label}
              {required && <span className="text-red-500 ml-1">*</span>}
            </label>
          )}
          {description && (
            <p className={cn(
              'text-sm mt-1',
              disabled ? 'text-gray-400' : 'text-gray-600'
            )}>
              {description}
            </p>
          )}
        </div>
      )}

      {/* Validation Message */}
      {validation && validation.message && (
        <div className={cn(
          'text-sm flex items-center gap-1',
          hasError ? 'text-red-600' : 'text-green-600'
        )}>
          <AlertCircle className="h-4 w-4" />
          {validation.message}
        </div>
      )}
    </div>
  );
}