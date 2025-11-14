/**
 * Generic Snackbar Component
 * 
 * Advanced snackbar notification with validation and theme support
 */

'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

export interface SnackbarItem {
  id: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  onClose?: () => void;
}

export interface GenericSnackbarProps {
  snackbars?: SnackbarItem[];
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';
  maxSnackbars?: number;
  className?: string;
  onSnackbarClose?: (snackbarId: string) => void;
}

export default function GenericSnackbar({
  snackbars = [],
  position = 'bottom-center',
  maxSnackbars = 3,
  className,
  onSnackbarClose
}: GenericSnackbarProps) {
  const [visibleSnackbars, setVisibleSnackbars] = useState<SnackbarItem[]>([]);

  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'top-center': 'top-4 left-1/2 transform -translate-x-1/2',
    'bottom-center': 'bottom-4 left-1/2 transform -translate-x-1/2'
  };

  const typeClasses = {
    success: 'bg-green-600 text-white',
    error: 'bg-red-600 text-white',
    warning: 'bg-yellow-600 text-white',
    info: 'bg-blue-600 text-white'
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4" />;
      case 'error':
        return <AlertCircle className="h-4 w-4" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4" />;
      case 'info':
        return <Info className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const handleClose = (snackbarId: string) => {
    setVisibleSnackbars(prev => prev.filter(snackbar => snackbar.id !== snackbarId));
    onSnackbarClose?.(snackbarId);
  };

  const handleAction = (snackbar: SnackbarItem) => {
    snackbar.action?.onClick();
    handleClose(snackbar.id);
  };

  useEffect(() => {
    if (snackbars.length > 0) {
      const newSnackbars = snackbars.slice(-maxSnackbars);
      setVisibleSnackbars(newSnackbars);

      // Auto-close snackbars
      newSnackbars.forEach(snackbar => {
        if (snackbar.duration && snackbar.duration > 0) {
          setTimeout(() => {
            handleClose(snackbar.id);
          }, snackbar.duration);
        }
      });
    }
  }, [snackbars, maxSnackbars]);

  if (visibleSnackbars.length === 0) return null;

  return (
    <div className={cn(
      'fixed z-50 space-y-2',
      positionClasses[position],
      className
    )}>
      {visibleSnackbars.map((snackbar) => (
        <div
          key={snackbar.id}
          className={cn(
            'flex items-center gap-3 px-4 py-3 rounded-md shadow-lg max-w-md',
            'animate-in slide-in-from-bottom-full duration-300',
            typeClasses[snackbar.type || 'info']
          )}
        >
          {/* Icon */}
          <div className="flex-shrink-0">
            {getIcon(snackbar.type || 'info')}
          </div>

          {/* Message */}
          <div className="flex-1 min-w-0">
            <span className="text-sm font-medium">
              {snackbar.message}
            </span>
          </div>

          {/* Action Button */}
          {snackbar.action && (
            <button
              onClick={() => handleAction(snackbar)}
              className="text-sm font-medium underline hover:no-underline"
            >
              {snackbar.action.label}
            </button>
          )}

          {/* Close Button */}
          <button
            onClick={() => handleClose(snackbar.id)}
            className="flex-shrink-0 text-white hover:text-gray-200 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
