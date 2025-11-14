/**
 * Generic Splitter Component
 * 
 * A resizable splitter/divider component for layouts
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GripVertical, GripWindow } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericSplitterProps {
  orientation?: 'horizontal' | 'vertical';
  initialSize?: number; // percentage (0-100)
  minSize?: number; // percentage
  maxSize?: number; // percentage
  resizable?: boolean;
  showHandle?: boolean;
  handleSize?: number;
  className?: string;
  children: [React.ReactNode, React.ReactNode];
  onResize?: (size: number) => void;
}

export const GenericSplitter: React.FC<GenericSplitterProps> = ({
  orientation = 'horizontal',
  initialSize = 50,
  minSize = 10,
  maxSize = 90,
  resizable = true,
  showHandle = true,
  handleSize = 8,
  className,
  children,
  onResize,
}) => {
  const [size, setSize] = useState(initialSize);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const startPosRef = useRef<number>(0);
  const startSizeRef = useRef<number>(0);

  const isHorizontal = orientation === 'horizontal';

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!resizable) return;
    
    e.preventDefault();
    setIsDragging(true);
    startPosRef.current = isHorizontal ? e.clientX : e.clientY;
    startSizeRef.current = size;
  }, [resizable, isHorizontal, size]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const containerSize = isHorizontal ? containerRect.width : containerRect.height;
    const delta = isHorizontal 
      ? e.clientX - startPosRef.current
      : e.clientY - startPosRef.current;
    
    const deltaPercent = (delta / containerSize) * 100;
    const newSize = Math.max(
      minSize,
      Math.min(maxSize, startSizeRef.current + deltaPercent)
    );

    setSize(newSize);
    onResize?.(newSize);
  }, [isDragging, isHorizontal, minSize, maxSize, onResize]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'flex w-full h-full',
        isHorizontal ? 'flex-row' : 'flex-col',
        className
      )}
    >
      <div
        className={cn(
          'overflow-auto',
          isHorizontal ? 'h-full' : 'w-full'
        )}
        style={{
          [isHorizontal ? 'width' : 'height']: `${size}%`,
        }}
      >
        {children[0]}
      </div>

      {showHandle && (
        <div
          onMouseDown={handleMouseDown}
          className={cn(
            'bg-gray-200 hover:bg-gray-300 transition-colors cursor-col-resize flex items-center justify-center',
            isDragging && 'bg-blue-500',
            isHorizontal ? 'w-1 cursor-col-resize' : 'h-1 cursor-row-resize',
            resizable || 'cursor-default'
          )}
          style={{
            [isHorizontal ? 'width' : 'height']: `${handleSize}px`,
          }}
        >
          {isHorizontal ? (
            <GripVertical className="h-4 w-4 text-gray-500" />
          ) : (
            <GripWindow className="h-4 w-4 text-gray-500 rotate-90" />
          )}
        </div>
      )}

      <div
        className={cn(
          'overflow-auto',
          isHorizontal ? 'h-full' : 'w-full'
        )}
        style={{
          [isHorizontal ? 'width' : 'height']: `${100 - size}%`,
        }}
      >
        {children[1]}
      </div>
    </div>
  );
};

export default GenericSplitter;
