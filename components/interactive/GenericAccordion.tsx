/**
 * Generic Accordion Component
 * 
 * Advanced accordion with validation and theme support
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, AlertCircle } from 'lucide-react';

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
  disabled?: boolean;
  defaultOpen?: boolean;
  icon?: React.ReactNode;
  description?: string;
}

export interface GenericAccordionProps {
  items: AccordionItem[];
  multiple?: boolean;
  disabled?: boolean;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onChange?: (openItems: string[]) => void;
}

export default function GenericAccordion({
  items = [],
  multiple = false,
  disabled = false,
  validation,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onChange
}: GenericAccordionProps) {
  const [openItems, setOpenItems] = useState<string[]>(
    items.filter(item => item.defaultOpen).map(item => item.id)
  );

  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const variantClasses = {
    default: 'border-gray-200',
    primary: 'border-blue-200',
    success: 'border-green-200',
    warning: 'border-yellow-200',
    error: 'border-red-200'
  };

  const errorClasses = hasError ? 'border-red-200' : '';
  const successClasses = isValid && !hasError ? 'border-green-200' : '';

  const handleToggle = (itemId: string) => {
    if (disabled) return;

    setOpenItems(prev => {
      const isOpen = prev.includes(itemId);
      let newOpenItems: string[];

      if (isOpen) {
        newOpenItems = prev.filter(id => id !== itemId);
      } else {
        if (multiple) {
          newOpenItems = [...prev, itemId];
        } else {
          newOpenItems = [itemId];
        }
      }

      onChange?.(newOpenItems);
      return newOpenItems;
    });
  };

  const isItemOpen = (itemId: string) => openItems.includes(itemId);

  return (
    <div className={cn('w-full', className)}>
      <div className="space-y-2">
        {items.map((item, index) => {
          const isOpen = isItemOpen(item.id);
          const isDisabled = disabled || item.disabled;

          return (
            <div
              key={item.id}
              className={cn(
                'border rounded-lg transition-all duration-200',
                variantClasses[theme],
                errorClasses,
                successClasses,
                isOpen && 'shadow-md',
                isDisabled && 'opacity-50'
              )}
            >
              {/* Header */}
              <button
                onClick={() => handleToggle(item.id)}
                disabled={isDisabled}
                className={cn(
                  'w-full flex items-center gap-3 p-4 text-left transition-colors',
                  'hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-opacity-20',
                  'disabled:cursor-not-allowed',
                  sizeClasses[size],
                  isOpen && 'bg-gray-50'
                )}
              >
                {/* Icon */}
                {item.icon && (
                  <div className="flex-shrink-0">
                    {item.icon}
                  </div>
                )}

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900">{item.title}</div>
                  {item.description && (
                    <div className="text-sm text-gray-500 mt-1">{item.description}</div>
                  )}
                </div>

                {/* Chevron */}
                <ChevronDown
                  className={cn(
                    'h-5 w-5 text-gray-400 transition-transform duration-200',
                    isOpen && 'rotate-180'
                  )}
                />
              </button>

              {/* Content */}
              {isOpen && (
                <div className="px-4 pb-4">
                  <div className="pt-2 border-t border-gray-100">
                    {item.content}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Validation Message */}
      {validation && validation.message && (
        <div className={cn(
          'mt-2 text-sm flex items-center gap-1',
          hasError ? 'text-red-600' : 'text-green-600'
        )}>
          <AlertCircle className="h-4 w-4" />
          {validation.message}
        </div>
      )}
    </div>
  );
}
