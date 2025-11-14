/**
 * Generic Checkbox Component
 * 
 * A flexible checkbox component with customizable styling
 */

import React, { forwardRef } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericCheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  helperText?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'filled';
  color?: 'blue' | 'green' | 'red' | 'purple' | 'orange';
  indeterminate?: boolean;
  required?: boolean;
  className?: string;
}

export const GenericCheckbox = forwardRef<HTMLInputElement, GenericCheckboxProps>(
  ({
    label,
    error,
    helperText,
    size = 'md',
    variant = 'default',
    color = 'blue',
    indeterminate = false,
    required = false,
    className,
    ...props
  }, ref) => {
    const sizeClasses = {
      sm: {
        checkbox: 'h-4 w-4',
        label: 'text-sm',
        helper: 'text-xs',
      },
      md: {
        checkbox: 'h-5 w-5',
        label: 'text-base',
        helper: 'text-sm',
      },
      lg: {
        checkbox: 'h-6 w-6',
        label: 'text-lg',
        helper: 'text-base',
      },
    };

    const colorClasses = {
      blue: 'text-blue-600 focus:ring-blue-500',
      green: 'text-green-600 focus:ring-green-500',
      red: 'text-red-600 focus:ring-red-500',
      purple: 'text-purple-600 focus:ring-purple-500',
      orange: 'text-orange-600 focus:ring-orange-500',
    };

    const variantClasses = {
      default: 'border-gray-300 bg-white',
      outline: 'border-2 border-gray-300 bg-transparent',
      filled: 'border-0 bg-gray-100',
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
                'flex items-center justify-center rounded border transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-offset-2',
                sizeClasses[size].checkbox,
                variantClasses[variant],
                colorClasses[color],
                error && 'border-red-500 focus:ring-red-500',
                props.checked && 'bg-current border-current',
                !props.checked && 'border-gray-300',
                props.disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              {props.checked && (
                <Check className="h-3 w-3 text-white" />
              )}
              {indeterminate && !props.checked && (
                <div className="h-0.5 w-2 bg-white rounded" />
              )}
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

GenericCheckbox.displayName = 'GenericCheckbox';

export default GenericCheckbox;