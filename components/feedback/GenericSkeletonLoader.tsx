/**
 * Generic Skeleton Loader Component
 * 
 * A skeleton loading component for content placeholders
 */

import React from 'react';
import { cn } from '@/lib/utils';

export interface GenericSkeletonLoaderProps {
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  width?: number | string;
  height?: number | string;
  animation?: 'pulse' | 'wave' | 'none';
  count?: number;
  className?: string;
}

export const GenericSkeletonLoader: React.FC<GenericSkeletonLoaderProps> = ({
  variant = 'text',
  width,
  height,
  animation = 'pulse',
  count = 1,
  className,
}) => {
  const animationClasses = {
    pulse: 'animate-pulse',
    wave: 'animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%] animate-[wave_1.5s_ease-in-out_infinite]',
    none: '',
  };

  const variantClasses = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: '',
    rounded: 'rounded-md',
  };

  const baseClasses = cn(
    'bg-gray-200',
    variantClasses[variant],
    animationClasses[animation],
    className
  );

  const style: React.CSSProperties = {};
  if (width) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height) style.height = typeof height === 'number' ? `${height}px` : height;

  if (count === 1) {
    return <div className={baseClasses} style={style} />;
  }

  return (
    <div className="space-y-2">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={baseClasses} style={style} />
      ))}
    </div>
  );
};

export default GenericSkeletonLoader;
