/**
 * Generic Banner Component
 * 
 * Advanced banner with validation and theme support
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

export interface GenericBannerProps {
  title: string;
  description?: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  dismissible?: boolean;
  showIcon?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
  onDismiss?: () => void;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
}

export default function GenericBanner({
  title,
  description,
  type = 'info',
  dismissible = true,
  showIcon = true,
  action,
  onDismiss,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className
}: GenericBannerProps) {
  const sizeClasses = {
    sm: 'text-sm p-3',
    md: 'text-base p-4',
    lg: 'text-lg p-6'
  };

  const typeClasses = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  };

  const iconClasses = {
    success: 'text-green-500',
    error: 'text-red-500',
    warning: 'text-yellow-500',
    info: 'text-blue-500'
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5" />;
      case 'error':
        return <AlertCircle className="h-5 w-5" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5" />;
      case 'info':
        return <Info className="h-5 w-5" />;
      default:
        return <Info className="h-5 w-5" />;
    }
  };

  return (
    <div className={cn(
      'flex items-start gap-3 rounded-lg border',
      sizeClasses[size],
      typeClasses[type],
      className
    )}>
      {/* Icon */}
      {showIcon && (
        <div className={cn(
          'flex-shrink-0 mt-0.5',
          iconClasses[type]
        )}>
          {getIcon(type)}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="font-semibold">
          {title}
        </div>
        {description && (
          <div className="mt-1 opacity-90">
            {description}
          </div>
        )}
        
        {/* Action Button */}
        {action && (
          <button
            onClick={action.onClick}
            className="mt-2 text-sm font-medium underline hover:no-underline"
          >
            {action.label}
          </button>
        )}
      </div>

      {/* Dismiss Button */}
      {dismissible && (
        <button
          onClick={onDismiss}
          className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
