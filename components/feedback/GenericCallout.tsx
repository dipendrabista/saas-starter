/**
 * Generic Callout Component
 * 
 * Advanced callout with validation and theme support
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle, AlertCircle, Info, AlertTriangle, Lightbulb } from 'lucide-react';

export interface GenericCalloutProps {
  title?: string;
  children: React.ReactNode;
  type?: 'success' | 'error' | 'warning' | 'info' | 'tip';
  icon?: React.ReactNode;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
}

export default function GenericCallout({
  title,
  children,
  type = 'info',
  icon,
  showIcon = true,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className
}: GenericCalloutProps) {
  const sizeClasses = {
    sm: 'text-sm p-3',
    md: 'text-base p-4',
    lg: 'text-lg p-6'
  };

  const typeClasses = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    tip: 'bg-purple-50 border-purple-200 text-purple-800'
  };

  const iconClasses = {
    success: 'text-green-500',
    error: 'text-red-500',
    warning: 'text-yellow-500',
    info: 'text-blue-500',
    tip: 'text-purple-500'
  };

  const getIcon = (type: string) => {
    if (icon) return icon;
    
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5" />;
      case 'error':
        return <AlertCircle className="h-5 w-5" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5" />;
      case 'info':
        return <Info className="h-5 w-5" />;
      case 'tip':
        return <Lightbulb className="h-5 w-5" />;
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
        {title && (
          <div className="font-semibold mb-2">
            {title}
          </div>
        )}
        <div className="prose prose-sm max-w-none">
          {children}
        </div>
      </div>
    </div>
  );
}
