/**
 * Generic Breadcrumb Component
 * 
 * A flexible breadcrumb navigation component
 */

import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface GenericBreadcrumbProps {
  items: BreadcrumbItem[];
  separator?: 'slash' | 'chevron' | 'arrow' | React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'pills';
  showHome?: boolean;
  homeHref?: string;
  className?: string;
  onItemClick?: (item: BreadcrumbItem, index: number) => void;
}

export const GenericBreadcrumb: React.FC<GenericBreadcrumbProps> = ({
  items,
  separator = 'chevron',
  size = 'md',
  variant = 'default',
  showHome = true,
  homeHref = '/',
  className,
  onItemClick,
}) => {
  const sizeClasses = {
    sm: {
      item: 'text-xs px-2 py-1',
      separator: 'h-3 w-3',
    },
    md: {
      item: 'text-sm px-3 py-1.5',
      separator: 'h-4 w-4',
    },
    lg: {
      item: 'text-base px-4 py-2',
      separator: 'h-5 w-5',
    },
  };

  const variantClasses = {
    default: 'hover:bg-gray-100 rounded-md',
    minimal: 'hover:text-gray-900',
    pills: 'bg-gray-100 hover:bg-gray-200 rounded-full',
  };

  const renderSeparator = () => {
    switch (separator) {
      case 'slash':
        return <span className="text-gray-400 mx-2">/</span>;
      case 'chevron':
        return <ChevronRight className={cn('text-gray-400 mx-2', sizeClasses[size].separator)} />;
      case 'arrow':
        return <span className="text-gray-400 mx-2">→</span>;
      default:
        return <span className="text-gray-400 mx-2">{separator}</span>;
    }
  };

  const allItems = showHome 
    ? [{ label: 'Home', href: homeHref, icon: <Home className={cn(sizeClasses[size].separator)} /> }, ...items]
    : items;

  return (
    <nav className={cn('flex items-center space-x-1', className)} aria-label="Breadcrumb">
      <ol className="flex items-center space-x-1">
        {allItems.map((item, index) => (
          <li key={index} className="flex items-center">
            {index > 0 && renderSeparator()}
            {item.href && !item.disabled ? (
              <a
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onItemClick?.(item, index);
                }}
                className={cn(
                  'flex items-center space-x-1 font-medium text-gray-700 transition-colors duration-200',
                  sizeClasses[size].item,
                  variantClasses[variant],
                  item.disabled && 'opacity-50 cursor-not-allowed',
                  index === allItems.length - 1 && 'text-gray-900 font-semibold'
                )}
              >
                {item.icon && <span>{item.icon}</span>}
                <span>{item.label}</span>
              </a>
            ) : (
              <span
                className={cn(
                  'flex items-center space-x-1 font-medium text-gray-700',
                  sizeClasses[size].item,
                  item.disabled && 'opacity-50 cursor-not-allowed',
                  index === allItems.length - 1 && 'text-gray-900 font-semibold'
                )}
              >
                {item.icon && <span>{item.icon}</span>}
                <span>{item.label}</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default GenericBreadcrumb;
