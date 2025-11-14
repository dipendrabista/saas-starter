/**
 * Generic Toast Component
 * 
 * Advanced toast notification with validation and theme support
 */

'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  onClose?: () => void;
}

export interface GenericToastProps {
  toasts?: ToastItem[];
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';
  maxToasts?: number;
  className?: string;
  onToastClose?: (toastId: string) => void;
}

export default function GenericToast({
  toasts = [],
  position = 'top-right',
  maxToasts = 5,
  className,
  onToastClose
}: GenericToastProps) {
  const [visibleToasts, setVisibleToasts] = useState<ToastItem[]>([]);

  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'top-center': 'top-4 left-1/2 transform -translate-x-1/2',
    'bottom-center': 'bottom-4 left-1/2 transform -translate-x-1/2'
  };

  const typeClasses = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  };

  const iconClasses = {
    success: 'text-green-500',
    error: 'text-red-500',
    warning: 'text-yellow-500',
    info: 'text-blue-500'
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5" />;
      case 'error':
        return <AlertCircle className="h-5 w-5" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5" />;
      case 'info':
        return <Info className="h-5 w-5" />;
      default:
        return <Info className="h-5 w-5" />;
    }
  };

  const handleClose = (toastId: string) => {
    setVisibleToasts(prev => prev.filter(toast => toast.id !== toastId));
    onToastClose?.(toastId);
  };

  const handleAction = (toast: ToastItem) => {
    toast.action?.onClick();
    handleClose(toast.id);
  };

  useEffect(() => {
    if (toasts.length > 0) {
      const newToasts = toasts.slice(-maxToasts);
      setVisibleToasts(newToasts);

      // Auto-close toasts
      newToasts.forEach(toast => {
        if (toast.duration && toast.duration > 0) {
          setTimeout(() => {
            handleClose(toast.id);
          }, toast.duration);
        }
      });
    }
  }, [toasts, maxToasts]);

  if (visibleToasts.length === 0) return null;

  return (
    <div className={cn(
      'fixed z-50 space-y-2',
      positionClasses[position],
      className
    )}>
      {visibleToasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'flex items-start gap-3 p-4 rounded-lg border shadow-lg max-w-sm',
            'animate-in slide-in-from-right-full duration-300',
            typeClasses[toast.type || 'info']
          )}
        >
          {/* Icon */}
          <div className={cn(
            'flex-shrink-0 mt-0.5',
            iconClasses[toast.type || 'info']
          )}>
            {getIcon(toast.type || 'info')}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm">
              {toast.title}
            </div>
            {toast.description && (
              <div className="text-sm mt-1 opacity-90">
                {toast.description}
              </div>
            )}
            
            {/* Action Button */}
            {toast.action && (
              <button
                onClick={() => handleAction(toast)}
                className="mt-2 text-sm font-medium underline hover:no-underline"
              >
                {toast.action.label}
              </button>
            )}
          </div>

          {/* Close Button */}
          <button
            onClick={() => handleClose(toast.id)}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
