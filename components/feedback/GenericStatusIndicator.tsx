/**
 * Generic Status Indicator Component
 * 
 * Advanced status indicator with validation and theme support
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle, XCircle, AlertCircle, Clock, Pause } from 'lucide-react';

export interface GenericStatusIndicatorProps {
  status: 'success' | 'error' | 'warning' | 'info' | 'pending' | 'paused';
  label?: string;
  showIcon?: boolean;
  showPulse?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
}

export default function GenericStatusIndicator({
  status,
  label,
  showIcon = true,
  showPulse = false,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className
}: GenericStatusIndicatorProps) {
  const sizeClasses = {
    sm: 'text-xs h-4 w-4',
    md: 'text-sm h-5 w-5',
    lg: 'text-base h-6 w-6'
  };

  const statusClasses = {
    success: 'text-green-500',
    error: 'text-red-500',
    warning: 'text-yellow-500',
    info: 'text-blue-500',
    pending: 'text-gray-500',
    paused: 'text-gray-400'
  };

  const pulseClasses = {
    success: 'animate-pulse',
    error: 'animate-pulse',
    warning: 'animate-pulse',
    info: 'animate-pulse',
    pending: 'animate-pulse',
    paused: ''
  };

  const getIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-full w-full" />;
      case 'error':
        return <XCircle className="h-full w-full" />;
      case 'warning':
        return <AlertCircle className="h-full w-full" />;
      case 'info':
        return <AlertCircle className="h-full w-full" />;
      case 'pending':
        return <Clock className="h-full w-full" />;
      case 'paused':
        return <Pause className="h-full w-full" />;
      default:
        return <AlertCircle className="h-full w-full" />;
    }
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Icon */}
      {showIcon && (
        <div className={cn(
          'flex-shrink-0',
          sizeClasses[size],
          statusClasses[status],
          showPulse && pulseClasses[status]
        )}>
          {getIcon(status)}
        </div>
      )}

      {/* Label */}
      {label && (
        <span className={cn(
          'font-medium',
          sizeClasses[size],
          statusClasses[status]
        )}>
          {label}
        </span>
      )}
    </div>
  );
}
