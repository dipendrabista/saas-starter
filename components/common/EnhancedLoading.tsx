/**
 * Enhanced Loading Component
 *
 * Provides various loading states with animations and customization options
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2, RefreshCw, Zap } from 'lucide-react';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'spinner' | 'dots' | 'pulse' | 'skeleton' | 'shimmer';
  text?: string;
  className?: string;
  fullScreen?: boolean;
  overlay?: boolean;
}

export function Loading({
  size = 'md',
  variant = 'spinner',
  text,
  className,
  fullScreen = false,
  overlay = false,
}: LoadingProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
    xl: 'h-12 w-12',
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
  };

  const renderSpinner = () => (
    <Loader2 className={cn('animate-spin', sizeClasses[size])} />
  );

  const renderDots = () => (
    <div className="flex space-x-1">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={cn(
            'rounded-full bg-current animate-pulse',
            size === 'sm' && 'h-1 w-1',
            size === 'md' && 'h-2 w-2',
            size === 'lg' && 'h-3 w-3',
            size === 'xl' && 'h-4 w-4'
          )}
          style={{
            animationDelay: `${i * 0.2}s`,
            animationDuration: '1s',
          }}
        />
      ))}
    </div>
  );

  const renderPulse = () => (
    <div
      className={cn('rounded-full bg-current animate-pulse', sizeClasses[size])}
    />
  );

  const renderSkeleton = () => (
    <div className="space-y-2">
      <div className="h-4 bg-muted rounded animate-pulse" />
      <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
      <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
    </div>
  );

  const renderShimmer = () => (
    <div className="relative overflow-hidden">
      <div className="h-4 bg-muted rounded" />
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent" />
    </div>
  );

  const renderVariant = () => {
    switch (variant) {
      case 'dots':
        return renderDots();
      case 'pulse':
        return renderPulse();
      case 'skeleton':
        return renderSkeleton();
      case 'shimmer':
        return renderShimmer();
      default:
        return renderSpinner();
    }
  };

  const content = (
    <div
      className={cn(
        'flex flex-col items-center justify-center space-y-3',
        textSizeClasses[size],
        className
      )}
    >
      {renderVariant()}
      {text && <p className="text-muted-foreground animate-pulse">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  if (overlay) {
    return (
      <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
}

// Specialized loading components
export function PageLoading({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loading size="lg" variant="spinner" text={text} />
    </div>
  );
}

export function CardLoading({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'h-4 bg-muted rounded animate-pulse',
            i === lines - 1 && 'w-3/4'
          )}
        />
      ))}
    </div>
  );
}

export function TableLoading({
  rows = 5,
  columns = 4,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex space-x-4">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div
              key={colIndex}
              className={cn(
                'h-4 bg-muted rounded animate-pulse flex-1',
                colIndex === columns - 1 && 'w-1/2'
              )}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function ButtonLoading({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      disabled
      className={cn(
        'inline-flex items-center justify-center space-x-2',
        props.className
      )}
    >
      <Loading size="sm" variant="spinner" />
      <span>{children}</span>
    </button>
  );
}

// Loading states for different scenarios
export function DataLoading({
  message = 'Loading data...',
}: {
  message?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-4">
      <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      <p className="text-muted-foreground">{message}</p>
    </div>
  );
}

export function SearchLoading({ query }: { query?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 space-y-3">
      <Zap className="h-6 w-6 animate-pulse text-primary" />
      <p className="text-sm text-muted-foreground">
        {query ? `Searching for "${query}"...` : 'Searching...'}
      </p>
    </div>
  );
}

// Hook for loading states
export function useLoading(initialState = false) {
  const [isLoading, setIsLoading] = React.useState(initialState);

  const startLoading = React.useCallback(() => setIsLoading(true), []);
  const stopLoading = React.useCallback(() => setIsLoading(false), []);
  const toggleLoading = React.useCallback(
    () => setIsLoading((prev) => !prev),
    []
  );

  return {
    isLoading,
    startLoading,
    stopLoading,
    toggleLoading,
  };
}
