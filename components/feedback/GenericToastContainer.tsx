/**
 * Generic Toast Container Component
 * 
 * Toast notification container
 */

import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Toast {
  id: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface GenericToastContainerProps {
  toasts: Toast[];
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';
  onRemove?: (id: string) => void;
  className?: string;
}

export const GenericToastContainer: React.FC<GenericToastContainerProps> = ({
  toasts,
  position = 'top-right',
  onRemove,
  className,
}) => {
  const [visibleToasts, setVisibleToasts] = useState<Toast[]>(toasts);

  useEffect(() => {
    setVisibleToasts(toasts);
  }, [toasts]);

  useEffect(() => {
    toasts.forEach((toast) => {
      const duration = toast.duration || 5000;
      if (duration > 0) {
        const timer = setTimeout(() => {
          handleRemove(toast.id);
        }, duration);
        return () => clearTimeout(timer);
      }
    });
  }, [toasts]);

  const handleRemove = (id: string) => {
    setVisibleToasts(prev => prev.filter(t => t.id !== id));
    onRemove?.(id);
  };

  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'top-center': 'top-4 left-1/2 transform -translate-x-1/2',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-center': 'bottom-4 left-1/2 transform -translate-x-1/2',
  };

  const typeIcons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  };

  const typeColors = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  if (visibleToasts.length === 0) return null;

  return (
    <div
      className={cn(
        'fixed z-50 space-y-2 max-w-sm w-full',
        positionClasses[position],
        className
      )}
    >
      {visibleToasts.map((toast) => {
        const Icon = typeIcons[toast.type || 'info'];
        return (
          <div
            key={toast.id}
            className={cn(
              'flex items-start space-x-3 p-4 border rounded-lg shadow-lg transition-all animate-in slide-in-from-right',
              typeColors[toast.type || 'info']
            )}
          >
            <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{toast.message}</p>
              {toast.action && (
                <button
                  onClick={toast.action.onClick}
                  className="mt-2 text-sm font-medium underline"
                >
                  {toast.action.label}
                </button>
              )}
            </div>
            <button
              onClick={() => handleRemove(toast.id)}
              className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default GenericToastContainer;
