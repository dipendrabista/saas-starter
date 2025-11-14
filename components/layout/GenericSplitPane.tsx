/**
 * Generic Split Pane Component
 * 
 * Advanced split pane with validation and theme support
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { GripVertical } from 'lucide-react';

export interface GenericSplitPaneProps {
  children: [React.ReactNode, React.ReactNode];
  direction?: 'horizontal' | 'vertical';
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  resizable?: boolean;
  showHandle?: boolean;
  handleSize?: number;
  className?: string;
  onResize?: (sizes: [number, number]) => void;
}

export default function GenericSplitPane({
  children,
  direction = 'horizontal',
  defaultSize = 50,
  minSize = 10,
  maxSize = 90,
  resizable = true,
  showHandle = true,
  handleSize = 8,
  className,
  onResize
}: GenericSplitPaneProps) {
  const [sizes, setSizes] = useState<[number, number]>([defaultSize, 100 - defaultSize]);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!resizable) return;
    
    e.preventDefault();
    setIsDragging(true);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const totalSize = direction === 'horizontal' ? rect.width : rect.height;
    const mousePosition = direction === 'horizontal' ? e.clientX - rect.left : e.clientY - rect.top;
    const percentage = (mousePosition / totalSize) * 100;
    
    const clampedPercentage = Math.min(Math.max(percentage, minSize), maxSize);
    const newSizes: [number, number] = [clampedPercentage, 100 - clampedPercentage];
    
    setSizes(newSizes);
    onResize?.(newSizes);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const containerClasses = direction === 'horizontal' ? 'flex' : 'flex flex-col';
  const handleClasses = direction === 'horizontal' 
    ? 'w-2 cursor-col-resize' 
    : 'h-2 cursor-row-resize';

  return (
    <div
      ref={containerRef}
      className={cn(
        'w-full h-full',
        containerClasses,
        className
      )}
    >
      {/* First Panel */}
      <div
        className="flex-shrink-0 overflow-hidden"
        style={{
          [direction === 'horizontal' ? 'width' : 'height']: `${sizes[0]}%`
        }}
      >
        {children[0]}
      </div>

      {/* Handle */}
      {showHandle && resizable && (
        <div
          ref={handleRef}
          className={cn(
            'flex items-center justify-center bg-gray-200 hover:bg-gray-300 transition-colors',
            handleClasses,
            isDragging && 'bg-gray-400'
          )}
          onMouseDown={handleMouseDown}
        >
          <GripVertical className={cn(
            'text-gray-500',
            direction === 'vertical' && 'rotate-90'
          )} />
        </div>
      )}

      {/* Second Panel */}
      <div
        className="flex-1 overflow-hidden"
        style={{
          [direction === 'horizontal' ? 'width' : 'height']: `${sizes[1]}%`
        }}
      >
        {children[1]}
      </div>
    </div>
  );
}
