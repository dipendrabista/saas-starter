/**
 * Generic Modal Component
 * 
 * Flexible modal component with multiple variants and animations
 */

'use client';

import React, { useEffect } from 'react';
import { Button } from '@/components/common/Button';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
  variant?: 'default' | 'centered' | 'sidebar' | 'bottom-sheet';
  theme?: 'default' | 'dark' | 'minimal';
  closable?: boolean;
  maskClosable?: boolean;
  keyboard?: boolean;
  loading?: boolean;
  className?: string;
  overlayClassName?: string;
  contentClassName?: string;
  headerClassName?: string;
  bodyClassName?: string;
  footerClassName?: string;
}

export default function GenericModal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md',
  variant = 'centered',
  theme = 'default',
  closable = true,
  maskClosable = true,
  keyboard = true,
  loading = false,
  className = '',
  overlayClassName = '',
  contentClassName = '',
  headerClassName = '',
  bodyClassName = '',
  footerClassName = ''
}: GenericModalProps) {
  // Handle keyboard events
  useEffect(() => {
    if (!keyboard || !isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [keyboard, isOpen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeClasses = {
    xs: 'max-w-xs',
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-full'
  };

  const variantClasses = {
    default: 'fixed inset-0 z-50',
    centered: 'fixed inset-0 z-50 flex items-center justify-center p-4',
    sidebar: 'fixed inset-y-0 right-0 z-50',
    'bottom-sheet': 'fixed inset-x-0 bottom-0 z-50'
  };

  const themeClasses = {
    default: 'bg-white',
    dark: 'bg-gray-900 text-white',
    minimal: 'bg-transparent'
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (maskClosable && e.target === e.currentTarget) {
      onClose();
    }
  };

  const renderContent = () => {
    if (variant === 'sidebar') {
      return (
        <div className={cn(
          'h-full w-full max-w-md bg-white shadow-xl transform transition-transform duration-300 ease-in-out',
          themeClasses[theme],
          contentClassName
        )}>
          {/* Header */}
          {(title || subtitle || closable) && (
            <div className={cn(
              'flex items-center justify-between p-6 border-b border-gray-200',
              headerClassName
            )}>
              <div className="flex-1">
                {title && (
                  <h2 className="text-lg font-semibold text-gray-900">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-sm text-gray-600 mt-1">
                    {subtitle}
                  </p>
                )}
              </div>
              {closable && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="ml-4"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          )}

          {/* Body */}
          <div className={cn(
            'flex-1 overflow-y-auto p-6',
            bodyClassName
          )}>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              children
            )}
          </div>

          {/* Footer */}
          {footer && (
            <div className={cn(
              'p-6 border-t border-gray-200',
              footerClassName
            )}>
              {footer}
            </div>
          )}
        </div>
      );
    }

    if (variant === 'bottom-sheet') {
      return (
        <div className={cn(
          'w-full max-h-[80vh] bg-white rounded-t-lg shadow-xl transform transition-transform duration-300 ease-in-out',
          themeClasses[theme],
          contentClassName
        )}>
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-8 h-1 bg-gray-300 rounded-full"></div>
          </div>

          {/* Header */}
          {(title || subtitle || closable) && (
            <div className={cn(
              'flex items-center justify-between px-6 py-4 border-b border-gray-200',
              headerClassName
            )}>
              <div className="flex-1">
                {title && (
                  <h2 className="text-lg font-semibold text-gray-900">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-sm text-gray-600 mt-1">
                    {subtitle}
                  </p>
                )}
              </div>
              {closable && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="ml-4"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          )}

          {/* Body */}
          <div className={cn(
            'flex-1 overflow-y-auto px-6 py-4',
            bodyClassName
          )}>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              children
            )}
          </div>

          {/* Footer */}
          {footer && (
            <div className={cn(
              'px-6 py-4 border-t border-gray-200',
              footerClassName
            )}>
              {footer}
            </div>
          )}
        </div>
      );
    }

    // Default centered modal
    return (
      <div className={cn(
        'w-full rounded-lg shadow-xl transform transition-all duration-300 ease-in-out',
        sizeClasses[size],
        themeClasses[theme],
        contentClassName
      )}>
        {/* Header */}
        {(title || subtitle || closable) && (
          <div className={cn(
            'flex items-center justify-between p-6 border-b border-gray-200',
            headerClassName
          )}>
            <div className="flex-1">
              {title && (
                <h2 className="text-lg font-semibold text-gray-900">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-sm text-gray-600 mt-1">
                  {subtitle}
                </p>
              )}
            </div>
            {closable && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="ml-4"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}

        {/* Body */}
        <div className={cn(
          'flex-1 overflow-y-auto p-6',
          bodyClassName
        )}>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            children
          )}
        </div>

        {/* Footer */}
        {footer && (
          <div className={cn(
            'p-6 border-t border-gray-200',
            footerClassName
          )}>
            {footer}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={cn(
      variantClasses[variant],
      className
    )}>
      {/* Overlay */}
      <div
        className={cn(
          'fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300',
          overlayClassName
        )}
        onClick={handleOverlayClick}
      />

      {/* Content */}
      {renderContent()}
    </div>
  );
}
