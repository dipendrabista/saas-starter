/**
 * Generic Loading Component
 * 
 * Comprehensive loading component with multiple variants
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface GenericLoadingProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'spinner' | 'dots' | 'pulse' | 'skeleton' | 'progress';
  theme?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  text?: string;
  className?: string;
  overlay?: boolean;
  fullScreen?: boolean;
}

export default function GenericLoading({
  size = 'md',
  variant = 'spinner',
  theme = 'default',
  text,
  className = '',
  overlay = false,
  fullScreen = false
}: GenericLoadingProps) {
  const sizeClasses = {
    xs: 'h-3 w-3',
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
    xl: 'h-12 w-12'
  };

  const themeClasses = {
    default: 'text-gray-600',
    primary: 'text-blue-600',
    secondary: 'text-gray-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    error: 'text-red-600'
  };

  const textSizeClasses = {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  const renderSpinner = () => (
    <div className={cn(
      'animate-spin rounded-full border-2 border-gray-200',
      sizeClasses[size],
      themeClasses[theme],
      'border-t-current'
    )} />
  );

  const renderDots = () => (
    <div className="flex space-x-1">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={cn(
            'rounded-full animate-pulse',
            size === 'xs' ? 'h-1 w-1' : 
            size === 'sm' ? 'h-2 w-2' :
            size === 'md' ? 'h-3 w-3' :
            size === 'lg' ? 'h-4 w-4' : 'h-5 w-5',
            themeClasses[theme]
          )}
          style={{
            animationDelay: `${i * 0.2}s`,
            animationDuration: '1s'
          }}
        />
      ))}
    </div>
  );

  const renderPulse = () => (
    <div className={cn(
      'rounded-full animate-pulse',
      sizeClasses[size],
      themeClasses[theme]
    )} />
  );

  const renderSkeleton = () => (
    <div className="space-y-2">
      <div className={cn(
        'animate-pulse bg-gray-200 rounded',
        size === 'xs' ? 'h-2 w-16' :
        size === 'sm' ? 'h-3 w-20' :
        size === 'md' ? 'h-4 w-24' :
        size === 'lg' ? 'h-5 w-32' : 'h-6 w-40'
      )} />
      <div className={cn(
        'animate-pulse bg-gray-200 rounded',
        size === 'xs' ? 'h-2 w-12' :
        size === 'sm' ? 'h-3 w-16' :
        size === 'md' ? 'h-4 w-20' :
        size === 'lg' ? 'h-5 w-24' : 'h-6 w-32'
      )} />
    </div>
  );

  const renderProgress = () => (
    <div className="w-full bg-gray-200 rounded-full overflow-hidden">
      <div className={cn(
        'h-full bg-current animate-pulse',
        themeClasses[theme]
      )} style={{ width: '60%' }} />
    </div>
  );

  const renderContent = () => {
    switch (variant) {
      case 'spinner':
        return renderSpinner();
      case 'dots':
        return renderDots();
      case 'pulse':
        return renderPulse();
      case 'skeleton':
        return renderSkeleton();
      case 'progress':
        return renderProgress();
      default:
        return renderSpinner();
    }
  };

  const content = (
    <div className={cn(
      'flex flex-col items-center justify-center gap-2',
      className
    )}>
      {renderContent()}
      {text && (
        <span className={cn(
          'font-medium',
          textSizeClasses[size],
          themeClasses[theme]
        )}>
          {text}
        </span>
      )}
    </div>
  );

  if (overlay) {
    return (
      <div className={cn(
        'absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50',
        fullScreen && 'fixed inset-0'
      )}>
        {content}
      </div>
    );
  }

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white flex items-center justify-center z-50">
        {content}
      </div>
    );
  }

  return content;
}
