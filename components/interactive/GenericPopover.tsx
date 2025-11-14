/**
 * Generic Popover Component
 * 
 * Advanced popover with positioning, validation, and theme support
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { X, AlertCircle } from 'lucide-react';

export interface GenericPopoverProps {
  children: React.ReactNode;
  content: React.ReactNode;
  title?: string;
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  trigger?: 'click' | 'hover' | 'focus' | 'manual';
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end' | 'left-start' | 'left-end' | 'right-start' | 'right-end';
  offset?: number;
  arrow?: boolean;
  closable?: boolean;
  closeOnClickOutside?: boolean;
  closeOnEscape?: boolean;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onOpenChange?: (open: boolean) => void;
  onOpen?: () => void;
  onClose?: () => void;
}

export default function GenericPopover({
  children,
  content,
  title,
  open,
  defaultOpen = false,
  disabled = false,
  trigger = 'click',
  placement = 'bottom',
  offset = 8,
  arrow = true,
  closable = true,
  closeOnClickOutside = true,
  closeOnEscape = true,
  validation,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onOpenChange,
  onOpen,
  onClose
}: GenericPopoverProps) {
  const [internalOpen, setInternalOpen] = useState(open !== undefined ? open : defaultOpen);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  const isOpen = open !== undefined ? open : internalOpen;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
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

  const placementClasses = {
    'top': 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    'top-start': 'bottom-full left-0 mb-2',
    'top-end': 'bottom-full right-0 mb-2',
    'bottom': 'top-full left-1/2 -translate-x-1/2 mt-2',
    'bottom-start': 'top-full left-0 mt-2',
    'bottom-end': 'top-full right-0 mt-2',
    'left': 'right-full top-1/2 -translate-y-1/2 mr-2',
    'left-start': 'right-full top-0 mr-2',
    'left-end': 'right-full bottom-0 mr-2',
    'right': 'left-full top-1/2 -translate-y-1/2 ml-2',
    'right-start': 'left-full top-0 ml-2',
    'right-end': 'left-full bottom-0 ml-2'
  };

  const arrowClasses = {
    'top': 'top-full left-1/2 -translate-x-1/2 border-t-white border-t-8 border-x-transparent border-x-8',
    'top-start': 'top-full left-4 border-t-white border-t-8 border-x-transparent border-x-8',
    'top-end': 'top-full right-4 border-t-white border-t-8 border-x-transparent border-x-8',
    'bottom': 'bottom-full left-1/2 -translate-x-1/2 border-b-white border-b-8 border-x-transparent border-x-8',
    'bottom-start': 'bottom-full left-4 border-b-white border-b-8 border-x-transparent border-x-8',
    'bottom-end': 'bottom-full right-4 border-b-white border-b-8 border-x-transparent border-x-8',
    'left': 'left-full top-1/2 -translate-y-1/2 border-l-white border-l-8 border-y-transparent border-y-8',
    'left-start': 'left-full top-4 border-l-white border-l-8 border-y-transparent border-y-8',
    'left-end': 'left-full bottom-4 border-l-white border-l-8 border-y-transparent border-y-8',
    'right': 'right-full top-1/2 -translate-y-1/2 border-r-white border-r-8 border-y-transparent border-y-8',
    'right-start': 'right-full top-4 border-r-white border-r-8 border-y-transparent border-y-8',
    'right-end': 'right-full bottom-4 border-r-white border-r-8 border-y-transparent border-y-8'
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

  const updatePosition = () => {
    if (!triggerRef.current || !popoverRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const popoverRect = popoverRef.current.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    let top = 0;
    let left = 0;

    switch (placement) {
      case 'top':
        top = triggerRect.top + scrollTop - popoverRect.height - offset;
        left = triggerRect.left + scrollLeft + (triggerRect.width - popoverRect.width) / 2;
        break;
      case 'top-start':
        top = triggerRect.top + scrollTop - popoverRect.height - offset;
        left = triggerRect.left + scrollLeft;
        break;
      case 'top-end':
        top = triggerRect.top + scrollTop - popoverRect.height - offset;
        left = triggerRect.right + scrollLeft - popoverRect.width;
        break;
      case 'bottom':
        top = triggerRect.bottom + scrollTop + offset;
        left = triggerRect.left + scrollLeft + (triggerRect.width - popoverRect.width) / 2;
        break;
      case 'bottom-start':
        top = triggerRect.bottom + scrollTop + offset;
        left = triggerRect.left + scrollLeft;
        break;
      case 'bottom-end':
        top = triggerRect.bottom + scrollTop + offset;
        left = triggerRect.right + scrollLeft - popoverRect.width;
        break;
      case 'left':
        top = triggerRect.top + scrollTop + (triggerRect.height - popoverRect.height) / 2;
        left = triggerRect.left + scrollLeft - popoverRect.width - offset;
        break;
      case 'left-start':
        top = triggerRect.top + scrollTop;
        left = triggerRect.left + scrollLeft - popoverRect.width - offset;
        break;
      case 'left-end':
        top = triggerRect.bottom + scrollTop - popoverRect.height;
        left = triggerRect.left + scrollLeft - popoverRect.width - offset;
        break;
      case 'right':
        top = triggerRect.top + scrollTop + (triggerRect.height - popoverRect.height) / 2;
        left = triggerRect.right + scrollLeft + offset;
        break;
      case 'right-start':
        top = triggerRect.top + scrollTop;
        left = triggerRect.right + scrollLeft + offset;
        break;
      case 'right-end':
        top = triggerRect.bottom + scrollTop - popoverRect.height;
        left = triggerRect.right + scrollLeft + offset;
        break;
    }

    setPosition({ top, left });
  };

  useEffect(() => {
    if (isOpen) {
      updatePosition();
    }
  }, [isOpen, placement, offset]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (closeOnClickOutside && 
          containerRef.current && 
          !containerRef.current.contains(event.target as Node)) {
        handleClose();
      }
    };

    const handleScroll = () => {
      if (isOpen) {
        updatePosition();
      }
    };

    const handleResize = () => {
      if (isOpen) {
        updatePosition();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('scroll', handleScroll);
      window.addEventListener('resize', handleResize);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen, closeOnClickOutside]);

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger */}
      <div
        ref={triggerRef}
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

      {/* Popover */}
      {isOpen && (
        <div
          ref={popoverRef}
          className={cn(
            'absolute z-50 rounded-lg border shadow-lg transition-all duration-200',
            'focus:outline-none',
            sizeClasses[size],
            variantClasses[theme],
            errorClasses,
            successClasses,
            placementClasses[placement],
            className
          )}
          style={{
            top: `${position.top}px`,
            left: `${position.left}px`
          }}
        >
          {/* Arrow */}
          {arrow && (
            <div
              className={cn(
                'absolute w-0 h-0',
                arrowClasses[placement]
              )}
            />
          )}

          {/* Header */}
          {(title || closable) && (
            <div className="flex items-center justify-between p-3 border-b">
              {title && (
                <h3 className="font-semibold text-gray-900">{title}</h3>
              )}
              {closable && (
                <button
                  onClick={handleClose}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          {/* Content */}
          <div className="p-3">
            {content}
          </div>

          {/* Validation Message */}
          {validation && validation.message && (
            <div className={cn(
              'px-3 pb-3 text-sm flex items-center gap-1',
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
