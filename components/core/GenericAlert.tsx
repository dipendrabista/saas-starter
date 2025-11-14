/**
 * Generic Alert Component
 * 
 * Flexible alert component with multiple variants and themes
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { 
  AlertCircle, 
  CheckCircle, 
  Info, 
  AlertTriangle, 
  X 
} from 'lucide-react';

export interface GenericAlertProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md' | 'lg';
  closable?: boolean;
  onClose?: () => void;
  icon?: React.ReactNode;
  title?: string;
  className?: string;
  showIcon?: boolean;
}

export default function GenericAlert({
  children,
  variant = 'default',
  size = 'md',
  closable = false,
  onClose,
  icon,
  title,
  className = '',
  showIcon = true
}: GenericAlertProps) {
  const [isVisible, setIsVisible] = React.useState(true);

  const handleClose = () => {
    setIsVisible(false);
    onClose?.();
  };

  const variantClasses = {
    default: 'bg-gray-50 border-gray-200 text-gray-800',
    success: 'bg-green-50 border-green-200 text-green-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  };

  const iconClasses = {
    default: 'text-gray-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    error: 'text-red-600',
    info: 'text-blue-600'
  };

  const sizeClasses = {
    sm: 'p-3 text-sm',
    md: 'p-4 text-sm',
    lg: 'p-6 text-base'
  };

  const getDefaultIcon = () => {
    switch (variant) {
      case 'success':
        return <CheckCircle className="h-5 w-5" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5" />;
      case 'error':
        return <AlertCircle className="h-5 w-5" />;
      case 'info':
        return <Info className="h-5 w-5" />;
      default:
        return <AlertCircle className="h-5 w-5" />;
    }
  };

  if (!isVisible) return null;

  return (
    <div className={cn(
      'border rounded-lg',
      variantClasses[variant],
      sizeClasses[size],
      className
    )}>
      <div className="flex items-start gap-3">
        {/* Icon */}
        {showIcon && (
          <div className={cn(
            'flex-shrink-0 mt-0.5',
            iconClasses[variant]
          )}>
            {icon || getDefaultIcon()}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          {title && (
            <h4 className="font-medium mb-1">
              {title}
            </h4>
          )}
          <div className="text-sm">
            {children}
          </div>
        </div>

        {/* Close Button */}
        {closable && (
          <button
            onClick={handleClose}
            className={cn(
              'flex-shrink-0 p-1 rounded-md hover:bg-black hover:bg-opacity-10 transition-colors',
              iconClasses[variant]
            )}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
