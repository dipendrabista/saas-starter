/**
 * Generic Header Component
 * 
 * Advanced header with validation and theme support
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface GenericHeaderProps {
  title: string;
  subtitle?: string;
  description?: string;
  icon?: React.ReactNode;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  children?: React.ReactNode;
}

export default function GenericHeader({
  title,
  subtitle,
  description,
  icon,
  showIcon = false,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  children
}: GenericHeaderProps) {
  const sizeClasses = {
    sm: 'text-sm p-4',
    md: 'text-base p-6',
    lg: 'text-lg p-8',
    xl: 'text-xl p-10'
  };

  const titleSizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl'
  };

  const subtitleSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  const descriptionSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-lg'
  };

  const variantClasses = {
    default: 'text-gray-900',
    primary: 'text-blue-900',
    success: 'text-green-900',
    warning: 'text-yellow-900',
    error: 'text-red-900'
  };

  const iconSizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-10 w-10',
    xl: 'h-12 w-12'
  };

  return (
    <header className={cn(
      'flex items-start gap-4',
      sizeClasses[size],
      className
    )}>
      {/* Icon */}
      {showIcon && icon && (
        <div className={cn(
          'flex-shrink-0 mt-1',
          iconSizeClasses[size],
          variantClasses[theme]
        )}>
          {icon}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Title */}
        <h1 className={cn(
          'font-bold',
          titleSizeClasses[size],
          variantClasses[theme]
        )}>
          {title}
        </h1>

        {/* Subtitle */}
        {subtitle && (
          <h2 className={cn(
            'font-semibold mt-1',
            subtitleSizeClasses[size],
            variantClasses[theme]
          )}>
            {subtitle}
          </h2>
        )}

        {/* Description */}
        {description && (
          <p className={cn(
            'text-gray-600 mt-2',
            descriptionSizeClasses[size]
          )}>
            {description}
          </p>
        )}
      </div>

      {/* Children (Actions, etc.) */}
      {children && (
        <div className="flex-shrink-0">
          {children}
        </div>
      )}
    </header>
  );
}
