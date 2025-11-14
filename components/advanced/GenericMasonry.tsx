/**
 * Generic Masonry Layout Component
 * 
 * A masonry/Pinterest-style grid layout
 */

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export interface MasonryItem {
  id: string;
  content: React.ReactNode;
  height?: number;
}

export interface GenericMasonryProps {
  items: MasonryItem[];
  columns?: number;
  gap?: number;
  breakpoints?: Record<number, number>; // { 640: 2, 1024: 3 }
  className?: string;
  onItemClick?: (item: MasonryItem, index: number) => void;
}

export const GenericMasonry: React.FC<GenericMasonryProps> = ({
  items,
  columns = 3,
  gap = 16,
  breakpoints,
  className,
  onItemClick,
}) => {
  const [columnCount, setColumnCount] = useState(columns);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateColumns = () => {
      if (!breakpoints) {
        setColumnCount(columns);
        return;
      }

      const width = window.innerWidth;
      const sortedBreakpoints = Object.keys(breakpoints)
        .map(Number)
        .sort((a, b) => b - a);

      for (const breakpoint of sortedBreakpoints) {
        if (width >= breakpoint) {
          setColumnCount(breakpoints[breakpoint]);
          return;
        }
      }

      setColumnCount(columns);
    };

    updateColumns();
    window.addEventListener('resize', updateColumns);
    return () => window.removeEventListener('resize', updateColumns);
  }, [columns, breakpoints]);

  const getColumnHeights = () => {
    return Array.from({ length: columnCount }, () => 0);
  };

  const distributeItems = () => {
    const columnHeights = getColumnHeights();
    const columns: React.ReactNode[][] = Array.from({ length: columnCount }, () => []);

    items.forEach((item, index) => {
      const shortestColumn = columnHeights.indexOf(Math.min(...columnHeights));
      columns[shortestColumn].push(
        <div
          key={item.id}
          onClick={() => onItemClick?.(item, index)}
          className="mb-4 break-inside-avoid"
        >
          {item.content}
        </div>
      );
      columnHeights[shortestColumn] += item.height || 200;
    });

    return columns;
  };

  return (
    <div
      ref={containerRef}
      className={cn('w-full', className)}
      style={{ gap: `${gap}px` }}
    >
      <div className="grid" style={{ gridTemplateColumns: `repeat(${columnCount}, 1fr)`, gap: `${gap}px` }}>
        {Array.from({ length: columnCount }, (_, colIndex) => (
          <div key={colIndex} className="flex flex-col">
            {distributeItems()[colIndex]}
          </div>
        ))}
      </div>
    </div>
  );
};

export default GenericMasonry;
