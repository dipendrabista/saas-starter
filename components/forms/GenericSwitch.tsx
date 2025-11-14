/**
 * Generic Switch Component
 * 
 * A flexible toggle switch component with customizable styling
 */

import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface GenericSwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  helperText?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'filled';
  color?: 'blue' | 'green' | 'red' | 'purple' | 'orange';
  required?: boolean;
  className?: string;
}

export const GenericSwitch = forwardRef<HTMLInputElement, GenericSwitchProps>(
  ({
    label,
    error,
    helperText,
    size = 'md',
    variant = 'default',
    color = 'blue',
    required = false,
    className,
    ...props
  }, ref) => {
    const sizeClasses = {
      sm: {
        switch: 'h-5 w-9',
        thumb: 'h-4 w-4',
        label: 'text-sm',
        helper: 'text-xs',
      },
      md: {
        switch: 'h-6 w-11',
        thumb: 'h-5 w-5',
        label: 'text-base',
        helper: 'text-sm',
      },
      lg: {
        switch: 'h-7 w-12',
        thumb: 'h-6 w-6',
        label: 'text-lg',
        helper: 'text-base',
      },
    };

    const colorClasses = {
      blue: 'bg-blue-600 focus:ring-blue-500',
      green: 'bg-green-600 focus:ring-green-500',
      red: 'bg-red-600 focus:ring-red-500',
      purple: 'bg-purple-600 focus:ring-purple-500',
      orange: 'bg-orange-600 focus:ring-orange-500',
    };

    const variantClasses = {
      default: 'bg-gray-200',
      outline: 'bg-gray-100 border-2 border-gray-300',
      filled: 'bg-gray-300',
    };

    return (
      <div className="w-full">
        <label className={cn(
          'flex items-start space-x-3 cursor-pointer',
          props.disabled && 'cursor-not-allowed opacity-50'
        )}>
          <div className="relative flex-shrink-0">
            <input
              ref={ref}
              type="checkbox"
              className={cn(
                'sr-only',
                className
              )}
              {...props}
            />
            <div
              className={cn(
                'relative inline-flex rounded-full transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-offset-2',
                sizeClasses[size].switch,
                variantClasses[variant],
                props.checked && colorClasses[color],
                error && 'ring-2 ring-red-500',
                props.disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              <div
                className={cn(
                  'inline-block rounded-full bg-white shadow transform transition-transform duration-200',
                  sizeClasses[size].thumb,
                  props.checked ? 'translate-x-5' : 'translate-x-0.5'
                )}
              />
            </div>
          </div>
          
          {label && (
            <div className="flex-1 min-w-0">
              <span className={cn(
                'font-medium text-gray-700',
                sizeClasses[size].label,
                error && 'text-red-600'
              )}>
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
              </span>
              
              {helperText && !error && (
                <p className={cn(
                  'text-gray-500 mt-1',
                  sizeClasses[size].helper
                )}>
                  {helperText}
                </p>
              )}
              
              {error && (
                <p className={cn(
                  'text-red-600 mt-1',
                  sizeClasses[size].helper
                )}>
                  {error}
                </p>
              )}
            </div>
          )}
        </label>
      </div>
    );
  }
);

GenericSwitch.displayName = 'GenericSwitch';

export default GenericSwitch;