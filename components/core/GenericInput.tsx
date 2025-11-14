/**
 * Generic Input Component
 * 
 * Comprehensive input component with validation, icons, and themes
 */

'use client';

import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

export interface GenericInputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outlined' | 'filled' | 'minimal';
  theme?: 'default' | 'success' | 'warning' | 'error';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  label?: string;
  helperText?: string;
  errorText?: string;
  successText?: string;
  showPasswordToggle?: boolean;
  showValidationIcon?: boolean;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  helperClassName?: string;
  errorClassName?: string;
  successClassName?: string;
  min?: number;
  max?: number;
  step?: number;
  pattern?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  maxLength?: number;
  minLength?: number;
}

const GenericInput = forwardRef<HTMLInputElement, GenericInputProps>(({
  type = 'text',
  placeholder,
  value,
  defaultValue,
  onChange,
  onBlur,
  onFocus,
  disabled = false,
  readonly = false,
  required = false,
  size = 'md',
  variant = 'default',
  theme = 'default',
  leftIcon,
  rightIcon,
  label,
  helperText,
  errorText,
  successText,
  showPasswordToggle = false,
  showValidationIcon = false,
  className = '',
  inputClassName = '',
  labelClassName = '',
  helperClassName = '',
  errorClassName = '',
  successClassName = '',
  min,
  max,
  step,
  pattern,
  autoComplete,
  autoFocus = false,
  maxLength,
  minLength,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = React.useState(false);
  const [isFocused, setIsFocused] = React.useState(false);

  const hasError = !!errorText;
  const hasSuccess = !!successText && !hasError;
  const isValid = hasSuccess || (showValidationIcon && !hasError && value && value.length > 0);

  const sizeClasses = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-4 text-base'
  };

  const variantClasses = {
    default: 'border border-gray-300 bg-white',
    outlined: 'border-2 border-gray-300 bg-transparent',
    filled: 'border-0 bg-gray-100',
    minimal: 'border-0 bg-transparent'
  };

  const themeClasses = {
    default: 'text-gray-900 placeholder-gray-500',
    success: 'text-green-900 placeholder-green-500 border-green-300 focus:border-green-500 focus:ring-green-500',
    warning: 'text-yellow-900 placeholder-yellow-500 border-yellow-300 focus:border-yellow-500 focus:ring-yellow-500',
    error: 'text-red-900 placeholder-red-500 border-red-300 focus:border-red-500 focus:ring-red-500'
  };

  const getValidationIcon = () => {
    if (!showValidationIcon) return null;
    
    if (hasError) {
      return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
    
    if (isValid) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    
    return null;
  };

  const handlePasswordToggle = () => {
    setShowPassword(!showPassword);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    onBlur?.();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e.target.value);
  };

  const inputType = type === 'password' && showPassword ? 'text' : type;

  return (
    <div className={cn('w-full', className)}>
      {/* Label */}
      {label && (
        <label className={cn(
          'block text-sm font-medium text-gray-700 mb-2',
          required && 'after:content-["*"] after:ml-0.5 after:text-red-500',
          labelClassName
        )}>
          {label}
        </label>
      )}

      {/* Input Container */}
      <div className="relative">
        {/* Left Icon */}
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <div className="h-4 w-4 text-gray-400">
              {leftIcon}
            </div>
          </div>
        )}

        {/* Input */}
        <input
          ref={ref}
          type={inputType}
          placeholder={placeholder}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          readOnly={readonly}
          required={required}
          min={min}
          max={max}
          step={step}
          pattern={pattern}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          maxLength={maxLength}
          minLength={minLength}
          className={cn(
            'w-full rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
            sizeClasses[size],
            variantClasses[variant],
            themeClasses[theme],
            leftIcon && 'pl-10',
            (rightIcon || showPasswordToggle || getValidationIcon()) && 'pr-10',
            disabled && 'opacity-50 cursor-not-allowed',
            readonly && 'cursor-default',
            hasError && 'border-red-300 focus:border-red-500 focus:ring-red-500',
            hasSuccess && 'border-green-300 focus:border-green-500 focus:ring-green-500',
            inputClassName
          )}
          {...props}
        />

        {/* Right Icons */}
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-1">
          {/* Password Toggle */}
          {type === 'password' && showPasswordToggle && (
            <button
              type="button"
              onClick={handlePasswordToggle}
              className="text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          )}

          {/* Custom Right Icon */}
          {rightIcon && (
            <div className="h-4 w-4 text-gray-400">
              {rightIcon}
            </div>
          )}

          {/* Validation Icon */}
          {getValidationIcon()}
        </div>
      </div>

      {/* Helper Text */}
      {helperText && !hasError && !hasSuccess && (
        <p className={cn(
          'mt-2 text-sm text-gray-600',
          helperClassName
        )}>
          {helperText}
        </p>
      )}

      {/* Error Text */}
      {hasError && (
        <p className={cn(
          'mt-2 text-sm text-red-600',
          errorClassName
        )}>
          {errorText}
        </p>
      )}

      {/* Success Text */}
      {hasSuccess && (
        <p className={cn(
          'mt-2 text-sm text-green-600',
          successClassName
        )}>
          {successText}
        </p>
      )}
    </div>
  );
});

GenericInput.displayName = 'GenericInput';

export default GenericInput;
