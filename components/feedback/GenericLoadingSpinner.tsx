/**
 * Generic Loading Spinner Component
 * 
 * Advanced loading spinner with validation and theme support
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface GenericLoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  showText?: boolean;
  text?: string;
  className?: string;
}

export default function GenericLoadingSpinner({
  size = 'md',
  variant = 'default',
  theme = 'default',
  showText = false,
  text = 'Loading...',
  className
}: GenericLoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
    xl: 'h-12 w-12'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  const variantClasses = {
    default: 'text-gray-500',
    primary: 'text-blue-500',
    success: 'text-green-500',
    warning: 'text-yellow-500',
    error: 'text-red-500'
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Spinner */}
      <Loader2 className={cn(
        'animate-spin',
        sizeClasses[size],
        variantClasses[theme]
      )} />
      
      {/* Text */}
      {showText && (
        <span className={cn(
          'font-medium',
          textSizeClasses[size],
          variantClasses[theme]
        )}>
          {text}
        </span>
      )}
    </div>
  );
}
