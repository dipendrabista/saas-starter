/**
 * Generic Accordion Component
 * 
 * A reusable accordion component with customizable styling and behavior
 */

import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
  disabled?: boolean;
  defaultOpen?: boolean;
}

export interface GenericAccordionProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
  variant?: 'default' | 'bordered' | 'minimal';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onToggle?: (itemId: string, isOpen: boolean) => void;
}

export const GenericAccordion: React.FC<GenericAccordionProps> = ({
  items,
  allowMultiple = false,
  variant = 'default',
  size = 'md',
  className,
  onToggle,
}) => {
  const [openItems, setOpenItems] = useState<Set<string>>(
    new Set(items.filter(item => item.defaultOpen).map(item => item.id))
  );

  const toggleItem = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    if (item?.disabled) return;

    setOpenItems(prev => {
      const newOpenItems = new Set(prev);
      
      if (newOpenItems.has(itemId)) {
        newOpenItems.delete(itemId);
      } else {
        if (!allowMultiple) {
          newOpenItems.clear();
        }
        newOpenItems.add(itemId);
      }
      
      onToggle?.(itemId, newOpenItems.has(itemId));
      return newOpenItems;
    });
  };

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const variantClasses = {
    default: 'border border-gray-200 rounded-lg',
    bordered: 'border border-gray-300 rounded-md divide-y divide-gray-200',
    minimal: 'space-y-1',
  };

  return (
    <div className={cn('w-full', variantClasses[variant], className)}>
      {items.map((item, index) => {
        const isOpen = openItems.has(item.id);
        const isLast = index === items.length - 1;

        return (
          <div
            key={item.id}
            className={cn(
              'transition-all duration-200',
              variant === 'bordered' && !isLast && 'border-b',
              variant === 'minimal' && 'border border-gray-200 rounded-md'
            )}
          >
            <button
              onClick={() => toggleItem(item.id)}
              disabled={item.disabled}
              className={cn(
                'w-full flex items-center justify-between p-4 text-left transition-colors duration-200',
                'hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset',
                item.disabled && 'opacity-50 cursor-not-allowed',
                sizeClasses[size],
                variant === 'minimal' && 'p-3'
              )}
            >
              <span className="font-medium text-gray-900">{item.title}</span>
              <div className="ml-2 flex-shrink-0">
                {isOpen ? (
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-500" />
                )}
              </div>
            </button>
            
            {isOpen && (
              <div
                className={cn(
                  'px-4 pb-4 text-gray-600',
                  variant === 'minimal' && 'px-3 pb-3'
                )}
              >
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default GenericAccordion;
