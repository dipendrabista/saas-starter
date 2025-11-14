/**
 * Generic Progress Component
 * 
 * Flexible progress component with multiple variants and themes
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface GenericProgressProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  theme?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  showLabel?: boolean;
  label?: string;
  showPercentage?: boolean;
  animated?: boolean;
  striped?: boolean;
  className?: string;
  labelClassName?: string;
  barClassName?: string;
}

export default function GenericProgress({
  value,
  max = 100,
  size = 'md',
  variant = 'default',
  theme = 'default',
  showLabel = false,
  label,
  showPercentage = false,
  animated = false,
  striped = false,
  className = '',
  labelClassName = '',
  barClassName = ''
}: GenericProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const sizeClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  };

  const themeClasses = {
    default: 'bg-gray-200',
    primary: 'bg-blue-200',
    secondary: 'bg-gray-200',
    success: 'bg-green-200',
    warning: 'bg-yellow-200',
    error: 'bg-red-200',
    info: 'bg-blue-200'
  };

  const barThemeClasses = {
    default: 'bg-gray-600',
    primary: 'bg-blue-600',
    secondary: 'bg-gray-600',
    success: 'bg-green-600',
    warning: 'bg-yellow-600',
    error: 'bg-red-600',
    info: 'bg-blue-600'
  };

  const variantClasses = {
    default: '',
    success: 'bg-green-600',
    warning: 'bg-yellow-600',
    error: 'bg-red-600',
    info: 'bg-blue-600'
  };

  const getBarClasses = () => {
    const baseClasses = 'h-full transition-all duration-300 ease-in-out';
    const variantClass = variant !== 'default' ? variantClasses[variant] : barThemeClasses[theme];
    const animationClasses = animated ? 'animate-pulse' : '';
    const stripeClasses = striped ? 'bg-stripes' : '';
    
    return cn(
      baseClasses,
      variantClass,
      animationClasses,
      stripeClasses,
      barClassName
    );
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Label */}
      {(showLabel || label) && (
        <div className={cn(
          'flex justify-between items-center mb-2',
          labelClassName
        )}>
          <span className="text-sm font-medium text-gray-700">
            {label || 'Progress'}
          </span>
          {showPercentage && (
            <span className="text-sm text-gray-500">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}

      {/* Progress Bar */}
      <div className={cn(
        'w-full rounded-full overflow-hidden',
        sizeClasses[size],
        themeClasses[theme]
      )}>
        <div
          className={getBarClasses()}
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-label={label || 'Progress'}
        />
      </div>

      {/* Value Display */}
      {!showLabel && !label && showPercentage && (
        <div className="mt-1 text-right">
          <span className="text-xs text-gray-500">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  );
}
