/**
 * Generic Badge Component
 * 
 * Flexible badge component with multiple variants and themes
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface GenericBadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  theme?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  rounded?: boolean;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}

export default function GenericBadge({
  children,
  variant = 'default',
  size = 'md',
  theme = 'default',
  rounded = false,
  className = '',
  onClick,
  disabled = false
}: GenericBadgeProps) {
  const baseClasses = 'inline-flex items-center font-medium transition-colors';

  const variantClasses = {
    default: 'bg-gray-100 text-gray-800',
    secondary: 'bg-gray-200 text-gray-900',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800',
    outline: 'border border-gray-300 bg-transparent text-gray-700'
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-2.5 py-1.5 text-sm',
    lg: 'px-3 py-2 text-base'
  };

  const themeClasses = {
    default: '',
    primary: variant === 'default' ? 'bg-blue-100 text-blue-800' : '',
    secondary: variant === 'default' ? 'bg-gray-100 text-gray-800' : '',
    success: variant === 'default' ? 'bg-green-100 text-green-800' : '',
    warning: variant === 'default' ? 'bg-yellow-100 text-yellow-800' : '',
    error: variant === 'default' ? 'bg-red-100 text-red-800' : '',
    info: variant === 'default' ? 'bg-blue-100 text-blue-800' : ''
  };

  const interactiveClasses = cn(
    onClick && !disabled && 'cursor-pointer hover:opacity-80',
    disabled && 'opacity-50 cursor-not-allowed'
  );

  return (
    <span
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        themeClasses[theme],
        rounded ? 'rounded-full' : 'rounded-md',
        interactiveClasses,
        className
      )}
      onClick={disabled ? undefined : onClick}
    >
      {children}
    </span>
  );
}