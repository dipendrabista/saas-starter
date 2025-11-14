/**
 * Generic Menu Component
 * 
 * Advanced menu with validation and theme support
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ChevronRight, Check, AlertCircle } from 'lucide-react';

export interface MenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  divider?: boolean;
  children?: MenuItem[];
  action?: () => void;
  href?: string;
  target?: string;
}

export interface GenericMenuProps {
  items: MenuItem[];
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  trigger?: 'click' | 'hover' | 'focus' | 'manual';
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end' | 'left-start' | 'left-end' | 'right-start' | 'right-end';
  offset?: number;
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
  onSelect?: (item: MenuItem) => void;
}

export default function GenericMenu({
  items = [],
  open,
  defaultOpen = false,
  disabled = false,
  trigger = 'click',
  placement = 'bottom-start',
  offset = 8,
  closeOnClickOutside = true,
  closeOnEscape = true,
  validation,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onOpenChange,
  onSelect
}: GenericMenuProps) {
  const [internalOpen, setInternalOpen] = useState(open !== undefined ? open : defaultOpen);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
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
    'bottom-start': 'top-full left-0 mt-2',
    'bottom-end': 'top-full right-0 mt-2',
    'top-start': 'bottom-full left-0 mb-2',
    'top-end': 'bottom-full right-0 mb-2',
    'left-start': 'right-full top-0 mr-2',
    'left-end': 'right-full bottom-0 mr-2',
    'right-start': 'left-full top-0 ml-2',
    'right-end': 'left-full bottom-0 ml-2'
  };

  const handleOpen = () => {
    if (disabled) return;
    
    setInternalOpen(true);
    onOpenChange?.(true);
  };

  const handleClose = () => {
    setInternalOpen(false);
    onOpenChange?.(false);
    setHoveredItem(null);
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
    handleOpen();
  };

  const handleMouseLeave = () => {
    if (disabled || trigger !== 'hover') return;
    handleClose();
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

  const handleItemClick = (item: MenuItem) => {
    if (item.disabled) return;
    
    onSelect?.(item);
    item.action?.();
    
    if (!item.children) {
      handleClose();
    }
  };

  const updatePosition = () => {
    if (!triggerRef.current || !menuRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const menuRect = menuRef.current.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    let top = 0;
    let left = 0;

    switch (placement) {
      case 'bottom-start':
        top = triggerRect.bottom + scrollTop + offset;
        left = triggerRect.left + scrollLeft;
        break;
      case 'bottom-end':
        top = triggerRect.bottom + scrollTop + offset;
        left = triggerRect.right + scrollLeft - menuRect.width;
        break;
      case 'top-start':
        top = triggerRect.top + scrollTop - menuRect.height - offset;
        left = triggerRect.left + scrollLeft;
        break;
      case 'top-end':
        top = triggerRect.top + scrollTop - menuRect.height - offset;
        left = triggerRect.right + scrollLeft - menuRect.width;
        break;
      case 'left-start':
        top = triggerRect.top + scrollTop;
        left = triggerRect.left + scrollLeft - menuRect.width - offset;
        break;
      case 'left-end':
        top = triggerRect.bottom + scrollTop - menuRect.height;
        left = triggerRect.left + scrollLeft - menuRect.width - offset;
        break;
      case 'right-start':
        top = triggerRect.top + scrollTop;
        left = triggerRect.right + scrollLeft + offset;
        break;
      case 'right-end':
        top = triggerRect.bottom + scrollTop - menuRect.height;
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

  const renderMenuItem = (item: MenuItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isHovered = hoveredItem === item.id;

    return (
      <div key={item.id}>
        {item.divider ? (
          <div className="border-t border-gray-200 my-1" />
        ) : (
          <div
            className={cn(
              'flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors',
              'hover:bg-gray-100',
              item.disabled && 'opacity-50 cursor-not-allowed',
              isHovered && 'bg-gray-100',
              level > 0 && 'pl-6'
            )}
            onClick={() => handleItemClick(item)}
            onMouseEnter={() => setHoveredItem(item.id)}
            onMouseLeave={() => setHoveredItem(null)}
          >
            {/* Icon */}
            {item.icon && (
              <div className="flex-shrink-0">
                {item.icon}
              </div>
            )}

            {/* Label */}
            <div className="flex-1 min-w-0">
              <div className="font-medium text-gray-900">{item.label}</div>
            </div>

            {/* Chevron for children */}
            {hasChildren && (
              <ChevronRight className="h-4 w-4 text-gray-400" />
            )}
          </div>
        )}

        {/* Children */}
        {hasChildren && isHovered && (
          <div className="absolute left-full top-0 ml-1 bg-white border border-gray-200 rounded-lg shadow-lg min-w-48 z-50">
            {item.children!.map(child => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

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
        {/* This should be replaced with actual trigger content */}
        <div className="p-2 border border-gray-300 rounded cursor-pointer">
          Menu Trigger
        </div>
      </div>

      {/* Menu */}
      {isOpen && (
        <div
          ref={menuRef}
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
          {/* Items */}
          <div className="py-1">
            {items.map(item => renderMenuItem(item))}
          </div>

          {/* Validation Message */}
          {validation && validation.message && (
            <div className={cn(
              'px-3 py-2 text-sm flex items-center gap-1 border-t',
              hasError ? 'text-red-600 bg-red-50' : 'text-green-600 bg-green-50'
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
