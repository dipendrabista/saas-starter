/**
 * Generic Resizable Component
 * 
 * A component that can be resized by dragging
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericResizableProps {
  children: React.ReactNode;
  defaultWidth?: number;
  defaultHeight?: number;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  resizeHandles?: ('n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw')[];
  showMaximize?: boolean;
  className?: string;
  onResize?: (width: number, height: number) => void;
}

export const GenericResizable: React.FC<GenericResizableProps> = ({
  children,
  defaultWidth = 400,
  defaultHeight = 300,
  minWidth = 100,
  minHeight = 100,
  maxWidth,
  maxHeight,
  resizeHandles = ['se'],
  showMaximize = true,
  className,
  onResize,
}) => {
  const [width, setWidth] = useState(defaultWidth);
  const [height, setHeight] = useState(defaultHeight);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isResizing, setIsResizing] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const startPosRef = useRef({ x: 0, y: 0 });
  const startSizeRef = useRef({ width: 0, height: 0 });

  const handleMouseDown = useCallback((handle: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsResizing(handle);
    startPosRef.current = { x: e.clientX, y: e.clientY };
    startSizeRef.current = { width, height };
  }, [width, height]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing || !containerRef.current) return;

    const deltaX = e.clientX - startPosRef.current.x;
    const deltaY = e.clientY - startPosRef.current.y;

    let newWidth = width;
    let newHeight = height;

    if (isResizing.includes('e')) {
      newWidth = Math.max(minWidth, Math.min(maxWidth || Infinity, startSizeRef.current.width + deltaX));
    }
    if (isResizing.includes('w')) {
      newWidth = Math.max(minWidth, Math.min(maxWidth || Infinity, startSizeRef.current.width - deltaX));
    }
    if (isResizing.includes('s')) {
      newHeight = Math.max(minHeight, Math.min(maxHeight || Infinity, startSizeRef.current.height + deltaY));
    }
    if (isResizing.includes('n')) {
      newHeight = Math.max(minHeight, Math.min(maxHeight || Infinity, startSizeRef.current.height - deltaY));
    }

    setWidth(newWidth);
    setHeight(newHeight);
    onResize?.(newWidth, newHeight);
  }, [isResizing, minWidth, minHeight, maxWidth, maxHeight, onResize]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(null);
  }, []);

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp]);

  const toggleMaximize = () => {
    setIsMaximized(!isMaximized);
  };

  const renderHandle = (handle: string) => {
    const handleClasses = {
      n: 'top-0 left-0 right-0 h-2 cursor-ns-resize',
      s: 'bottom-0 left-0 right-0 h-2 cursor-ns-resize',
      e: 'top-0 right-0 bottom-0 w-2 cursor-ew-resize',
      w: 'top-0 left-0 bottom-0 w-2 cursor-ew-resize',
      ne: 'top-0 right-0 w-4 h-4 cursor-nesw-resize',
      nw: 'top-0 left-0 w-4 h-4 cursor-nwse-resize',
      se: 'bottom-0 right-0 w-4 h-4 cursor-nwse-resize',
      sw: 'bottom-0 left-0 w-4 h-4 cursor-nesw-resize',
    };

    return (
      <div
        key={handle}
        className={cn(
          'absolute bg-transparent hover:bg-blue-500/20 transition-colors',
          handleClasses[handle as keyof typeof handleClasses]
        )}
        onMouseDown={(e) => handleMouseDown(handle, e)}
      />
    );
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative border border-gray-300 rounded-lg overflow-hidden bg-white',
        isMaximized && 'fixed inset-4 z-50',
        className
      )}
      style={{
        width: isMaximized ? 'calc(100% - 2rem)' : `${width}px`,
        height: isMaximized ? 'calc(100% - 2rem)' : `${height}px`,
      }}
    >
      {showMaximize && (
        <button
          onClick={toggleMaximize}
          className="absolute top-2 right-2 p-2 bg-gray-100 hover:bg-gray-200 rounded-md z-10"
        >
          {isMaximized ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </button>
      )}

      <div className="w-full h-full overflow-auto">
        {children}
      </div>

      {!isMaximized && resizeHandles.map(handle => renderHandle(handle))}
    </div>
  );
};

export default GenericResizable;
