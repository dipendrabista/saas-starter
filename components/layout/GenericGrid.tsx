/**
 * Generic Grid Layout Component
 * 
 * A flexible grid layout component
 */

import React from 'react';
import { cn } from '@/lib/utils';

export interface GenericGridProps {
  columns?: number;
  rows?: number;
  gap?: number;
  gapX?: number;
  gapY?: number;
  responsive?: Record<string, number>; // { sm: 1, md: 2, lg: 4 }
  className?: string;
  children: React.ReactNode;
}

export const GenericGrid: React.FC<GenericGridProps> = ({
  columns,
  rows,
  gap = 4,
  gapX,
  gapY,
  responsive,
  className,
  children,
}) => {
  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: columns ? `repeat(${columns}, 1fr)` : undefined,
    gridTemplateRows: rows ? `repeat(${rows}, 1fr)` : undefined,
    gap: gap ? `${gap * 0.25}rem` : undefined,
    columnGap: gapX ? `${gapX * 0.25}rem` : undefined,
    rowGap: gapY ? `${gapY * 0.25}rem` : undefined,
  };

  const responsiveClasses = responsive
    ? Object.entries(responsive).map(([breakpoint, cols]) => {
        const breakpointMap: Record<string, string> = {
          sm: 'sm',
          md: 'md',
          lg: 'lg',
          xl: 'xl',
          '2xl': '2xl',
        };
        return `grid-cols-${cols} ${breakpointMap[breakpoint]}:grid-cols-${cols}`;
      }).join(' ')
    : '';

  return (
    <div
      className={cn('grid', responsiveClasses, className)}
      style={!responsive ? gridStyle : undefined}
    >
      {children}
    </div>
  );
};

export default GenericGrid;
