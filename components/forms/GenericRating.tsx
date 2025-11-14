/**
 * Generic Rating Component
 * 
 * Advanced rating with validation and theme support
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Star, AlertCircle } from 'lucide-react';

export interface GenericRatingProps {
  value?: number;
  defaultValue?: number;
  max?: number;
  disabled?: boolean;
  readonly?: boolean;
  allowHalf?: boolean;
  showValue?: boolean;
  showLabel?: boolean;
  label?: string;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onChange?: (value: number) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export default function GenericRating({
  value,
  defaultValue = 0,
  max = 5,
  disabled = false,
  readonly = false,
  allowHalf = false,
  showValue = false,
  showLabel = false,
  label,
  validation,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onChange,
  onFocus,
  onBlur
}: GenericRatingProps) {
  const [internalValue, setInternalValue] = useState<number>(value !== undefined ? value : defaultValue);
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  const currentValue = value !== undefined ? value : internalValue;
  const displayValue = hoverValue !== null ? hoverValue : currentValue;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };

  const variantClasses = {
    default: 'text-yellow-400',
    primary: 'text-blue-400',
    success: 'text-green-400',
    warning: 'text-yellow-400',
    error: 'text-red-400'
  };

  const errorClasses = hasError ? 'text-red-400' : '';
  const successClasses = isValid && !hasError ? 'text-green-400' : '';

  const handleClick = (rating: number) => {
    if (disabled || readonly) return;
    
    setInternalValue(rating);
    onChange?.(rating);
  };

  const handleMouseEnter = (rating: number) => {
    if (disabled || readonly) return;
    setHoverValue(rating);
  };

  const handleMouseLeave = () => {
    if (disabled || readonly) return;
    setHoverValue(null);
  };

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const renderStar = (index: number) => {
    const rating = index + 1;
    const isHalf = allowHalf && displayValue % 1 !== 0 && Math.ceil(displayValue) === rating;
    const isFilled = rating <= displayValue;
    const isHalfFilled = isHalf && displayValue % 1 >= 0.5;

    return (
      <button
        key={index}
        type="button"
        onClick={() => handleClick(rating)}
        onMouseEnter={() => handleMouseEnter(rating)}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={disabled}
        className={cn(
          'transition-colors focus:outline-none focus:ring-2 focus:ring-opacity-20',
          'disabled:cursor-not-allowed',
          'readonly:cursor-default',
          sizeClasses[size],
          variantClasses[theme],
          errorClasses,
          successClasses,
          isFocused && 'ring-2 ring-blue-500 ring-opacity-20'
        )}
      >
        <Star
          className={cn(
            'transition-colors',
            isFilled || isHalfFilled ? 'fill-current' : 'text-gray-300'
          )}
        />
      </button>
    );
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Label */}
      {showLabel && label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}

      {/* Rating Stars */}
      <div className="flex items-center gap-1">
        {Array.from({ length: max }, (_, index) => renderStar(index))}
      </div>

      {/* Value Display */}
      {showValue && (
        <div className="mt-2 text-sm text-gray-600">
          {displayValue} / {max}
        </div>
      )}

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