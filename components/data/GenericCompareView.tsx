/**
 * Generic Compare View Component
 * 
 * A side-by-side comparison view component
 */

import React, { useState } from 'react';
import { Eye, EyeOff, Download } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CompareItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface GenericCompareViewProps {
  left: CompareItem;
  right: CompareItem;
  showSyncScroll?: boolean;
  showLabels?: boolean;
  showDownload?: boolean;
  splitRatio?: number; // 0-1, 0.5 means 50/50
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const GenericCompareView: React.FC<GenericCompareViewProps> = ({
  left,
  right,
  showSyncScroll = true,
  showLabels = true,
  showDownload = false,
  splitRatio = 0.5,
  orientation = 'horizontal',
  className,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [ratio, setRatio] = useState(splitRatio);
  const [leftScroll, setLeftScroll] = useState(0);
  const [rightScroll, setRightScroll] = useState(0);
  const leftRef = React.useRef<HTMLDivElement>(null);
  const rightRef = React.useRef<HTMLDivElement>(null);

  const handleMouseDown = () => {
    setIsDragging(true);
  };

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;

      const container = document.querySelector('.compare-container');
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const newRatio = orientation === 'horizontal'
        ? (e.clientX - rect.left) / rect.width
        : (e.clientY - rect.top) / rect.height;

      setRatio(Math.max(0.1, Math.min(0.9, newRatio)));
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, orientation]);

  const handleLeftScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (showSyncScroll && rightRef.current) {
      const scrollTop = e.currentTarget.scrollTop;
      const scrollLeft = e.currentTarget.scrollLeft;
      rightRef.current.scrollTop = scrollTop;
      rightRef.current.scrollLeft = scrollLeft;
    }
    setLeftScroll(e.currentTarget.scrollTop);
  };

  const handleRightScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (showSyncScroll && leftRef.current) {
      const scrollTop = e.currentTarget.scrollTop;
      const scrollLeft = e.currentTarget.scrollLeft;
      leftRef.current.scrollTop = scrollTop;
      leftRef.current.scrollLeft = scrollLeft;
    }
    setRightScroll(e.currentTarget.scrollTop);
  };

  const handleDownload = (side: 'left' | 'right') => {
    const element = side === 'left' ? leftRef.current : rightRef.current;
    if (!element) return;

    const html = element.innerHTML;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${side}-${Date.now()}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={cn(
      'w-full compare-container',
      orientation === 'horizontal' ? 'flex' : 'flex flex-col',
      className
    )}>
      {/* Left Side */}
      <div
        className={cn(
          'relative border border-gray-200 rounded-lg overflow-hidden',
          orientation === 'horizontal' ? 'border-r-0 rounded-r-none' : 'border-b-0 rounded-b-none'
        )}
        style={{
          [orientation === 'horizontal' ? 'width' : 'height']: `${ratio * 100}%`,
        }}
      >
        {showLabels && (
          <div className="absolute top-0 left-0 right-0 bg-gray-100 border-b border-gray-200 px-4 py-2 z-10">
            <div className="flex items-center justify-between">
              <span className="font-medium text-gray-700">{left.label}</span>
              {showDownload && (
                <button
                  onClick={() => handleDownload('left')}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <Download className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
        <div
          ref={leftRef}
          onScroll={handleLeftScroll}
          className="w-full h-full overflow-auto"
          style={{ paddingTop: showLabels ? '48px' : '0' }}
        >
          {left.content}
        </div>
      </div>

      {/* Resize Handle */}
      <div
        onMouseDown={handleMouseDown}
        className={cn(
          'bg-gray-300 hover:bg-gray-400 cursor-col-resize transition-colors',
          orientation === 'horizontal' ? 'w-1 cursor-col-resize' : 'h-1 cursor-row-resize',
          isDragging && 'bg-blue-500'
        )}
      />

      {/* Right Side */}
      <div
        className={cn(
          'relative border border-gray-200 rounded-lg overflow-hidden',
          orientation === 'horizontal' ? 'border-l-0 rounded-l-none' : 'border-t-0 rounded-t-none'
        )}
        style={{
          [orientation === 'horizontal' ? 'width' : 'height']: `${(1 - ratio) * 100}%`,
        }}
      >
        {showLabels && (
          <div className="absolute top-0 left-0 right-0 bg-gray-100 border-b border-gray-200 px-4 py-2 z-10">
            <div className="flex items-center justify-between">
              <span className="font-medium text-gray-700">{right.label}</span>
              {showDownload && (
                <button
                  onClick={() => handleDownload('right')}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <Download className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
        <div
          ref={rightRef}
          onScroll={handleRightScroll}
          className="w-full h-full overflow-auto"
          style={{ paddingTop: showLabels ? '48px' : '0' }}
        >
          {right.content}
        </div>
      </div>
    </div>
  );
};

export default GenericCompareView;
