/**
 * Generic Card Component
 * 
 * Flexible card component with multiple variants and themes
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface GenericCardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  description?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  actions?: React.ReactNode;
  variant?: 'default' | 'outlined' | 'elevated' | 'filled' | 'minimal';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  theme?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  hoverable?: boolean;
  clickable?: boolean;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export default function GenericCard({
  children,
  title,
  subtitle,
  description,
  header,
  footer,
  actions,
  variant = 'default',
  size = 'md',
  theme = 'default',
  hoverable = false,
  clickable = false,
  loading = false,
  disabled = false,
  className = '',
  onClick,
  onMouseEnter,
  onMouseLeave
}: GenericCardProps) {
  const variantClasses = {
    default: 'bg-white border border-gray-200',
    outlined: 'bg-transparent border-2 border-gray-300',
    elevated: 'bg-white shadow-lg border-0',
    filled: 'bg-gray-50 border border-gray-200',
    minimal: 'bg-transparent border-0'
  };

  const sizeClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10'
  };

  const themeClasses = {
    default: 'text-gray-900',
    primary: 'text-blue-900 bg-blue-50 border-blue-200',
    secondary: 'text-gray-900 bg-gray-50 border-gray-200',
    success: 'text-green-900 bg-green-50 border-green-200',
    warning: 'text-yellow-900 bg-yellow-50 border-yellow-200',
    error: 'text-red-900 bg-red-50 border-red-200',
    info: 'text-blue-900 bg-blue-50 border-blue-200'
  };

  const interactiveClasses = cn(
    hoverable && 'hover:shadow-md transition-shadow duration-200',
    clickable && 'cursor-pointer hover:scale-[1.02] transition-transform duration-200',
    disabled && 'opacity-50 cursor-not-allowed'
  );

  return (
    <div
      className={cn(
        'rounded-lg overflow-hidden',
        variantClasses[variant],
        sizeClasses[size],
        themeClasses[theme],
        interactiveClasses,
        className
      )}
      onClick={disabled ? undefined : onClick}
      onMouseEnter={disabled ? undefined : onMouseEnter}
      onMouseLeave={disabled ? undefined : onMouseLeave}
    >
      {/* Header */}
      {(title || subtitle || description || header || actions) && (
        <div className="border-b border-gray-200 pb-4 mb-4">
          {header || (
            <div className="flex items-start justify-between">
              <div className="flex-1">
                {title && (
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {title}
                  </h3>
                )}
                {subtitle && (
                  <h4 className="text-sm font-medium text-gray-600 mb-2">
                    {subtitle}
                  </h4>
                )}
                {description && (
                  <p className="text-sm text-gray-500">
                    {description}
                  </p>
                )}
              </div>
              {actions && (
                <div className="ml-4">
                  {actions}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="space-y-3">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      ) : (
        <>
          {/* Content */}
          <div className="flex-1">
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="border-t border-gray-200 pt-4 mt-4">
              {footer}
            </div>
          )}
        </>
      )}
    </div>
  );
}
