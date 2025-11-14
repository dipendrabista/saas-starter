/**
 * Generic Button Component
 * 
 * Comprehensive button component with multiple variants, sizes, and states
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface GenericButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'link' | 'destructive';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  theme?: 'default' | 'success' | 'warning' | 'error' | 'info';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  form?: string;
}

export default function GenericButton({
  children,
  variant = 'primary',
  size = 'md',
  theme = 'default',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  onClick,
  type = 'button',
  form
}: GenericButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500',
    outline: 'border border-gray-300 bg-transparent text-gray-700 hover:bg-gray-50 focus:ring-blue-500',
    ghost: 'bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-500',
    link: 'bg-transparent text-blue-600 hover:text-blue-700 underline-offset-4 hover:underline focus:ring-blue-500',
    destructive: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500'
  };

  const sizeClasses = {
    xs: 'h-7 px-2 text-xs',
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-sm',
    lg: 'h-11 px-6 text-base',
    xl: 'h-12 px-8 text-lg'
  };

  const themeClasses = {
    default: '',
    success: variant === 'primary' ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500' : '',
    warning: variant === 'primary' ? 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500' : '',
    error: variant === 'primary' ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500' : '',
    info: variant === 'primary' ? 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500' : ''
  };

  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      form={form}
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        themeClasses[theme],
        fullWidth && 'w-full',
        className
      )}
      disabled={isDisabled}
      onClick={onClick}
    >
      {loading && (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      )}
      
      {!loading && leftIcon && (
        <span className="mr-2">
          {leftIcon}
        </span>
      )}
      
      {children}
      
      {!loading && rightIcon && (
        <span className="ml-2">
          {rightIcon}
        </span>
      )}
    </button>
  );
}
