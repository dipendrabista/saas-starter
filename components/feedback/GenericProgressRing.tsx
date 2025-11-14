/**
 * Generic Progress Ring Component
 * 
 * Advanced progress ring with validation and theme support
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export interface GenericProgressRingProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  showValue?: boolean;
  showPercentage?: boolean;
  formatValue?: (value: number) => string;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
}

export default function GenericProgressRing({
  value,
  max = 100,
  size = 120,
  strokeWidth = 8,
  showValue = true,
  showPercentage = true,
  formatValue,
  validation,
  variant = 'default',
  theme = 'default',
  className
}: GenericProgressRingProps) {
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(value / max, 0), 1);
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress * circumference);

  const variantClasses = {
    default: 'text-gray-600',
    primary: 'text-blue-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    error: 'text-red-600'
  };

  const strokeClasses = {
    default: 'stroke-blue-500',
    primary: 'stroke-blue-600',
    success: 'stroke-green-600',
    warning: 'stroke-yellow-600',
    error: 'stroke-red-600'
  };

  const errorClasses = hasError ? 'stroke-red-500' : '';
  const successClasses = isValid && !hasError ? 'stroke-green-500' : '';

  const renderValue = (val: number) => {
    return formatValue ? formatValue(val) : val.toString();
  };

  return (
    <div className={cn('flex flex-col items-center', className)}>
      {/* Progress Ring */}
      <div className="relative">
        <svg
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          {/* Background Circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-gray-200"
          />
          
          {/* Progress Circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            className={cn(
              strokeClasses[theme],
              errorClasses,
              successClasses
            )}
          />
        </svg>

        {/* Value Display */}
        {showValue && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className={cn(
                'font-bold',
                size === 120 ? 'text-lg' : size === 80 ? 'text-base' : 'text-sm',
                variantClasses[theme],
                hasError && 'text-red-600',
                isValid && !hasError && 'text-green-600'
              )}>
                {renderValue(value)}
              </div>
              {showPercentage && (
                <div className={cn(
                  'text-xs opacity-70',
                  size === 120 ? 'text-sm' : 'text-xs'
                )}>
                  {Math.round(progress * 100)}%
                </div>
              )}
            </div>
          </div>
        )}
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
