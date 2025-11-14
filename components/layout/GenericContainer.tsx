/**
 * Generic Container Component
 * 
 * Advanced container with validation and theme support
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface GenericContainerProps {
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  margin?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  border?: boolean;
  background?: 'transparent' | 'white' | 'gray' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
}

export default function GenericContainer({
  children,
  size = 'md',
  padding = 'md',
  margin = 'none',
  rounded = 'md',
  shadow = 'sm',
  border = false,
  background = 'white',
  className
}: GenericContainerProps) {
  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-4xl',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    full: 'max-w-full'
  };

  const paddingClasses = {
    none: 'p-0',
    sm: 'p-2',
    md: 'p-4',
    lg: 'p-6',
    xl: 'p-8'
  };

  const marginClasses = {
    none: 'm-0',
    sm: 'm-2',
    md: 'm-4',
    lg: 'm-6',
    xl: 'm-8'
  };

  const roundedClasses = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full'
  };

  const shadowClasses = {
    none: 'shadow-none',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
    '2xl': 'shadow-2xl'
  };

  const backgroundClasses = {
    transparent: 'bg-transparent',
    white: 'bg-white',
    gray: 'bg-gray-50',
    primary: 'bg-blue-50',
    success: 'bg-green-50',
    warning: 'bg-yellow-50',
    error: 'bg-red-50'
  };

  return (
    <div
      className={cn(
        'w-full mx-auto',
        sizeClasses[size],
        paddingClasses[padding],
        marginClasses[margin],
        roundedClasses[rounded],
        shadowClasses[shadow],
        backgroundClasses[background],
        border && 'border border-gray-200',
        className
      )}
    >
      {children}
    </div>
  );
}
