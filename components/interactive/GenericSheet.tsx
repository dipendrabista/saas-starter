/**
 * Generic Sheet Component
 * 
 * Advanced sheet/sidebar with positioning, validation, and theme support
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { X, AlertCircle } from 'lucide-react';

export interface GenericSheetProps {
  children: React.ReactNode;
  content: React.ReactNode;
  title?: string;
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  trigger?: 'click' | 'hover' | 'focus' | 'manual';
  side?: 'left' | 'right' | 'top' | 'bottom';
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  closable?: boolean;
  closeOnClickOutside?: boolean;
  closeOnEscape?: boolean;
  overlay?: boolean;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onOpenChange?: (open: boolean) => void;
  onOpen?: () => void;
  onClose?: () => void;
}

export default function GenericSheet({
  children,
  content,
  title,
  open,
  defaultOpen = false,
  disabled = false,
  trigger = 'click',
  side = 'right',
  size = 'md',
  closable = true,
  closeOnClickOutside = true,
  closeOnEscape = true,
  overlay = true,
  validation,
  variant = 'default',
  theme = 'default',
  className,
  onOpenChange,
  onOpen,
  onClose
}: GenericSheetProps) {
  const [internalOpen, setInternalOpen] = useState(open !== undefined ? open : defaultOpen);
  const [isHovering, setIsHovering] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const isOpen = open !== undefined ? open : internalOpen;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const sizeClasses = {
    sm: side === 'left' || side === 'right' ? 'w-80' : 'h-80',
    md: side === 'left' || side === 'right' ? 'w-96' : 'h-96',
    lg: side === 'left' || side === 'right' ? 'w-[32rem]' : 'h-[32rem]',
    xl: side === 'left' || side === 'right' ? 'w-[40rem]' : 'h-[40rem]',
    full: side === 'left' || side === 'right' ? 'w-full' : 'h-full'
  };

  const variantClasses = {
    default: 'bg-white border-gray-200',
    primary: 'bg-blue-50 border-blue-200',
    success: 'bg-green-50 border-green-200',
    warning: 'bg-yellow-50 border-yellow-200',
    error: 'bg-red-50 border-red-200'
  };

  const errorClasses = hasError ? 'bg-red-50 border-red-200' : '';
  const successClasses = isValid && !hasError ? 'bg-green-50 border-green-200' : '';

  const sideClasses = {
    left: 'left-0 top-0 h-full border-r',
    right: 'right-0 top-0 h-full border-l',
    top: 'top-0 left-0 w-full border-b',
    bottom: 'bottom-0 left-0 w-full border-t'
  };

  const handleOpen = () => {
    if (disabled) return;
    
    setInternalOpen(true);
    onOpenChange?.(true);
    onOpen?.();
  };

  const handleClose = () => {
    setInternalOpen(false);
    onOpenChange?.(false);
    onClose?.();
  };

  const handleToggle = () => {
    if (disabled) return;
    
    if (isOpen) {
      handleClose();
    } else {
      handleOpen();
    }
  };

  const handleMouseEnter = () => {
    if (disabled || trigger !== 'hover') return;
    setIsHovering(true);
    handleOpen();
  };

  const handleMouseLeave = () => {
    if (disabled || trigger !== 'hover') return;
    setIsHovering(false);
    setTimeout(() => {
      if (!isHovering) {
        handleClose();
      }
    }, 100);
  };

  const handleFocus = () => {
    if (disabled || trigger !== 'focus') return;
    handleOpen();
  };

  const handleBlur = () => {
    if (disabled || trigger !== 'focus') return;
    handleClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    
    if (e.key === 'Escape' && closeOnEscape) {
      handleClose();
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (closeOnClickOutside && 
          containerRef.current && 
          !containerRef.current.contains(event.target as Node)) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, closeOnClickOutside]);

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

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger */}
      <div
        className="inline-block"
        onClick={trigger === 'click' ? handleToggle : undefined}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        tabIndex={disabled ? -1 : 0}
      >
        {children}
      </div>

      {/* Overlay */}
      {isOpen && overlay && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-200"
          onClick={closeOnClickOutside ? handleClose : undefined}
        />
      )}

      {/* Sheet */}
      {isOpen && (
        <div
          ref={sheetRef}
          className={cn(
            'fixed z-50 transition-transform duration-200 ease-in-out',
            'focus:outline-none',
            sizeClasses[size],
            variantClasses[theme],
            errorClasses,
            successClasses,
            sideClasses[side],
            className
          )}
        >
          {/* Header */}
          {(title || closable) && (
            <div className="flex items-center justify-between p-4 border-b">
              {title && (
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
              )}
              {closable && (
                <button
                  onClick={handleClose}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {content}
          </div>

          {/* Validation Message */}
          {validation && validation.message && (
            <div className={cn(
              'px-4 pb-4 text-sm flex items-center gap-1',
              hasError ? 'text-red-600' : 'text-green-600'
            )}>
              <AlertCircle className="h-4 w-4" />
              {validation.message}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
