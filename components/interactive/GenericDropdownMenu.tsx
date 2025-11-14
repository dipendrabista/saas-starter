/**
 * Generic Dropdown Menu Component
 * 
 * An advanced dropdown menu component
 */

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  divider?: boolean;
  onClick?: () => void;
  children?: MenuItem[];
}

export interface GenericDropdownMenuProps {
  trigger: React.ReactNode;
  items: MenuItem[];
  placement?: 'bottom' | 'bottom-start' | 'bottom-end' | 'top' | 'top-start' | 'top-end';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'card';
  showCheckmark?: boolean;
  onItemClick?: (item: MenuItem) => void;
  className?: string;
}

export const GenericDropdownMenu: React.FC<GenericDropdownMenuProps> = ({
  trigger,
  items,
  placement = 'bottom-start',
  size = 'md',
  variant = 'default',
  showCheckmark = false,
  onItemClick,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: 'text-xs py-1.5 px-2',
    md: 'text-sm py-2 px-3',
    lg: 'text-base py-2.5 px-4',
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        triggerRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleItemClick = (item: MenuItem) => {
    if (item.disabled) return;

    if (item.onClick) {
      item.onClick();
    }
    onItemClick?.(item);

    if (!item.children || item.children.length === 0) {
      setSelectedItem(item.id);
      setIsOpen(false);
    }
  };

  const getPlacementClasses = () => {
    const baseClasses = 'absolute z-50 mt-2';
    const placementMap = {
      'bottom': 'top-full left-1/2 transform -translate-x-1/2',
      'bottom-start': 'top-full left-0',
      'bottom-end': 'top-full right-0',
      'top': 'bottom-full left-1/2 transform -translate-x-1/2',
      'top-start': 'bottom-full left-0',
      'top-end': 'bottom-full right-0',
    };
    return `${baseClasses} ${placementMap[placement]}`;
  };

  const variantClasses = {
    default: 'bg-white border border-gray-200 shadow-lg rounded-md',
    minimal: 'bg-white shadow-lg rounded-md border border-gray-100',
    card: 'bg-white border border-gray-200 shadow-xl rounded-lg p-2',
  };

  const renderMenuItem = (item: MenuItem, level: number = 0) => {
    if (item.divider) {
      return <div key={item.id} className="my-1 border-t border-gray-200" />;
    }

    const hasChildren = item.children && item.children.length > 0;
    const isSelected = selectedItem === item.id;

    return (
      <div key={item.id}>
        <button
          onClick={() => handleItemClick(item)}
          disabled={item.disabled}
          className={cn(
            'w-full flex items-center justify-between rounded-md transition-colors',
            sizeClasses[size],
            item.disabled
              ? 'text-gray-400 cursor-not-allowed'
              : 'text-gray-700 hover:bg-gray-100',
            level > 0 && 'pl-8',
            variant === 'card' && 'mb-1'
          )}
          style={{ paddingLeft: `${level * 16 + 12}px` }}
        >
          <div className="flex items-center space-x-2 flex-1">
            {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
            <span className="text-left">{item.label}</span>
          </div>
          {hasChildren && (
            <ChevronDown className="h-4 w-4 text-gray-400 ml-2" />
          )}
          {showCheckmark && isSelected && (
            <Check className="h-4 w-4 text-blue-500 ml-2" />
          )}
        </button>
        {hasChildren && isOpen && (
          <div className="ml-4 mt-1 space-y-1">
            {item.children!.map((child) => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={cn('relative inline-block', className)}>
      <div
        ref={triggerRef}
        onClick={() => setIsOpen(!isOpen)}
        className="cursor-pointer"
      >
        {trigger}
      </div>

      {isOpen && (
        <div
          ref={menuRef}
          className={cn(
            getPlacementClasses(),
            variantClasses[variant],
            'min-w-[200px] py-1'
          )}
        >
          {items.map((item) => renderMenuItem(item))}
        </div>
      )}
    </div>
  );
};

export default GenericDropdownMenu;
