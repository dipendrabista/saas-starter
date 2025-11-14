/**
 * Generic Empty State Component
 * 
 * Advanced empty state with validation and theme support
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, Search, FileX, Inbox, Package } from 'lucide-react';

export interface GenericEmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  type?: 'default' | 'search' | 'file' | 'inbox' | 'package';
  showIcon?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
}

export default function GenericEmptyState({
  title,
  description,
  icon,
  type = 'default',
  showIcon = true,
  action,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className
}: GenericEmptyStateProps) {
  const sizeClasses = {
    sm: 'text-sm p-6',
    md: 'text-base p-8',
    lg: 'text-lg p-12'
  };

  const iconSizeClasses = {
    sm: 'h-12 w-12',
    md: 'h-16 w-16',
    lg: 'h-20 w-20'
  };

  const variantClasses = {
    default: 'text-gray-500',
    primary: 'text-blue-500',
    success: 'text-green-500',
    warning: 'text-yellow-500',
    error: 'text-red-500'
  };

  const getIcon = (type: string) => {
    if (icon) return icon;
    
    switch (type) {
      case 'search':
        return <Search className="h-full w-full" />;
      case 'file':
        return <FileX className="h-full w-full" />;
      case 'inbox':
        return <Inbox className="h-full w-full" />;
      case 'package':
        return <Package className="h-full w-full" />;
      default:
        return <AlertCircle className="h-full w-full" />;
    }
  };

  return (
    <div className={cn(
      'flex flex-col items-center justify-center text-center',
      sizeClasses[size],
      className
    )}>
      {/* Icon */}
      {showIcon && (
        <div className={cn(
          'flex-shrink-0 mb-4',
          iconSizeClasses[size],
          variantClasses[theme]
        )}>
          {getIcon(type)}
        </div>
      )}

      {/* Title */}
      <h3 className={cn(
        'font-semibold mb-2',
        size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl'
      )}>
        {title}
      </h3>

      {/* Description */}
      {description && (
        <p className={cn(
          'text-gray-600 mb-6 max-w-md',
          size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base'
        )}>
          {description}
        </p>
      )}

      {/* Action Button */}
      {action && (
        <button
          onClick={action.onClick}
          className={cn(
            'px-4 py-2 rounded-md font-medium transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-opacity-20',
            size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base',
            variantClasses[theme],
            'hover:opacity-80'
          )}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
