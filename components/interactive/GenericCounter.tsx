/**
 * Generic Counter Component
 * 
 * Advanced counter with validation and theme support
 */

'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Plus, Minus, AlertCircle } from 'lucide-react';

export interface GenericCounterProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  readonly?: boolean;
  showButtons?: boolean;
  showInput?: boolean;
  allowNegative?: boolean;
  formatValue?: (value: number) => string;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onChange?: (value: number) => void;
  onIncrement?: (value: number) => void;
  onDecrement?: (value: number) => void;
}

export default function GenericCounter({
  value,
  defaultValue = 0,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  readonly = false,
  showButtons = true,
  showInput = true,
  allowNegative = false,
  formatValue,
  validation,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onChange,
  onIncrement,
  onDecrement
}: GenericCounterProps) {
  const [internalValue, setInternalValue] = useState(value !== undefined ? value : defaultValue);
  const [isFocused, setIsFocused] = useState(false);

  const currentValue = value !== undefined ? value : internalValue;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const sizeClasses = {
    sm: 'text-sm h-8',
    md: 'text-base h-10',
    lg: 'text-lg h-12'
  };

  const buttonSizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12'
  };

  const variantClasses = {
    default: 'border-gray-300 focus:border-blue-500',
    primary: 'border-blue-300 focus:border-blue-500',
    success: 'border-green-300 focus:border-green-500',
    warning: 'border-yellow-300 focus:border-yellow-500',
    error: 'border-red-300 focus:border-red-500'
  };

  const errorClasses = hasError ? 'border-red-500 focus:border-red-500' : '';
  const successClasses = isValid && !hasError ? 'border-green-500 focus:border-green-500' : '';

  const handleIncrement = () => {
    if (disabled || readonly) return;
    
    const newValue = Math.min(currentValue + step, max);
    if (newValue !== currentValue) {
      setInternalValue(newValue);
      onChange?.(newValue);
      onIncrement?.(newValue);
    }
  };

  const handleDecrement = () => {
    if (disabled || readonly) return;
    
    const newValue = Math.max(currentValue - step, allowNegative ? -Infinity : min);
    if (newValue !== currentValue) {
      setInternalValue(newValue);
      onChange?.(newValue);
      onDecrement?.(newValue);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled || readonly) return;
    
    const inputValue = e.target.value;
    if (inputValue === '') {
      setInternalValue(0);
      onChange?.(0);
      return;
    }

    const numValue = parseFloat(inputValue);
    if (isNaN(numValue)) return;

    const clampedValue = Math.min(Math.max(numValue, allowNegative ? -Infinity : min), max);
    setInternalValue(clampedValue);
    onChange?.(clampedValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled || readonly) return;
    
    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        handleIncrement();
        break;
      case 'ArrowDown':
        e.preventDefault();
        handleDecrement();
        break;
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const displayValue = formatValue ? formatValue(currentValue) : currentValue.toString();
  const canIncrement = currentValue < max;
  const canDecrement = allowNegative ? true : currentValue > min;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Decrement Button */}
      {showButtons && (
        <button
          onClick={handleDecrement}
          disabled={disabled || readonly || !canDecrement}
          className={cn(
            'flex items-center justify-center rounded-md border transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-opacity-20',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            buttonSizeClasses[size],
            variantClasses[theme],
            errorClasses,
            successClasses,
            !disabled && !readonly && canDecrement && 'hover:bg-gray-50'
          )}
        >
          <Minus className={cn(
            size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'
          )} />
        </button>
      )}

      {/* Input */}
      {showInput && (
        <div className="relative">
          <input
            type="number"
            value={displayValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            disabled={disabled || readonly}
            min={allowNegative ? undefined : min}
            max={max}
            step={step}
            className={cn(
              'w-20 text-center border rounded-md transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-opacity-20',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              sizeClasses[size],
              variantClasses[theme],
              errorClasses,
              successClasses,
              isFocused && 'ring-2 ring-blue-500 ring-opacity-20'
            )}
          />
        </div>
      )}

      {/* Increment Button */}
      {showButtons && (
        <button
          onClick={handleIncrement}
          disabled={disabled || readonly || !canIncrement}
          className={cn(
            'flex items-center justify-center rounded-md border transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-opacity-20',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            buttonSizeClasses[size],
            variantClasses[theme],
            errorClasses,
            successClasses,
            !disabled && !readonly && canIncrement && 'hover:bg-gray-50'
          )}
        >
          <Plus className={cn(
            size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'
          )} />
        </button>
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
