/**
 * Generic Textarea Component
 * 
 * A flexible textarea component with customizable styling
 */

import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface GenericTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'filled';
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
  showCharacterCount?: boolean;
  maxLength?: number;
  required?: boolean;
  className?: string;
}

export const GenericTextarea = forwardRef<HTMLTextAreaElement, GenericTextareaProps>(
  ({
    label,
    error,
    helperText,
    size = 'md',
    variant = 'default',
    resize = 'vertical',
    showCharacterCount = false,
    maxLength,
    required = false,
    className,
    ...props
  }, ref) => {
    const [characterCount, setCharacterCount] = React.useState(
      props.value?.toString().length || 0
    );

    const sizeClasses = {
      sm: {
        input: 'px-3 py-2 text-sm',
        label: 'text-sm',
        helper: 'text-xs',
      },
      md: {
        input: 'px-3 py-2 text-base',
        label: 'text-sm',
        helper: 'text-sm',
      },
      lg: {
        input: 'px-4 py-3 text-lg',
        label: 'text-base',
        helper: 'text-base',
      },
    };

    const variantClasses = {
      default: 'border border-gray-300 bg-white focus:border-blue-500 focus:ring-blue-500',
      outline: 'border-2 border-gray-300 bg-transparent focus:border-blue-500 focus:ring-blue-500',
      filled: 'border-0 bg-gray-100 focus:bg-white focus:ring-2 focus:ring-blue-500',
    };

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setCharacterCount(e.target.value.length);
      props.onChange?.(e);
    };

    return (
      <div className="w-full">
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
        
        <div className="relative">
          <textarea
            ref={ref}
            className={cn(
              'w-full rounded-md transition-colors duration-200',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'placeholder:text-gray-400',
              sizeClasses[size].input,
              variantClasses[variant],
              error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
              className
            )}
            style={{ resize }}
            maxLength={maxLength}
            onChange={handleChange}
            {...props}
          />
          
          {showCharacterCount && maxLength && (
            <div className="absolute bottom-2 right-2 text-xs text-gray-400">
              {characterCount}/{maxLength}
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

GenericTextarea.displayName = 'GenericTextarea';

export default GenericTextarea;