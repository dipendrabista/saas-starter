/**
 * Layout Comparison Component
 * 
 * Side-by-side layout comparison
 */

'use client';

import React, { useState } from 'react';
import { X, Maximize2, Minimize2 } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { LayoutVariant } from '@/config/layout.config';
import { LayoutRenderer } from './LayoutRenderer';
import { cn } from '@/lib/utils';

export const LayoutComparison: React.FC<{
  leftVariant?: LayoutVariant;
  rightVariant?: LayoutVariant;
  onClose?: () => void;
  className?: string;
}> = ({ leftVariant, rightVariant, onClose, className }) => {
  const { config } = useLayout();
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen && !leftVariant && !rightVariant) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          'fixed bottom-20 right-4 z-50 p-3 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700',
          'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors',
          className
        )}
        title="Compare Layouts"
      >
        <Maximize2 className="h-5 w-5" />
      </button>
    );
  }

  const left = leftVariant || config.variant;
  const right = rightVariant || config.variant;

  return (
    <div className={cn('fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4', className)}>
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full h-full max-w-7xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Layout Comparison
          </h2>
          <button
            onClick={() => {
              setIsOpen(false);
              onClose?.();
            }}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Comparison View */}
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 border-r border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{left}</span>
            </div>
            <div className="h-full overflow-auto">
              <LayoutRenderer variant={left}>
                <div className="p-4">Preview content for {left} layout</div>
              </LayoutRenderer>
            </div>
          </div>
          <div className="flex-1 overflow-hidden">
            <div className="p-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{right}</span>
            </div>
            <div className="h-full overflow-auto">
              <LayoutRenderer variant={right}>
                <div className="p-4">Preview content for {right} layout</div>
              </LayoutRenderer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

