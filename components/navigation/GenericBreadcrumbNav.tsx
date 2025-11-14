/**
 * Generic Breadcrumb Navigation Component
 * 
 * Advanced breadcrumb navigation component
 */

import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
}

export interface GenericBreadcrumbNavProps {
  items: BreadcrumbItem[];
  showHome?: boolean;
  homeHref?: string;
  separator?: 'slash' | 'chevron' | 'arrow';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'bold';
  maxItems?: number;
  className?: string;
}

export const GenericBreadcrumbNav: React.FC<GenericBreadcrumbNavProps> = ({
  items,
  showHome = true,
  homeHref = '/',
  separator = 'chevron',
  size = 'md',
  variant = 'default',
  maxItems,
  className,
}) => {
  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  const displayItems = maxItems && items.length > maxItems
    ? [
        items[0],
        { label: '...', href: undefined },
        ...items.slice(-(maxItems - 1)),
      ]
    : items;

  const renderSeparator = () => {
    switch (separator) {
      case 'slash':
        return <span className="mx-2 text-gray-400">/</span>;
      case 'arrow':
        return <ChevronRight className="h-4 w-4 text-gray-400 mx-2 rotate-90" />;
      default:
        return <ChevronRight className="h-4 w-4 text-gray-400 mx-2" />;
    }
  };

  const renderItem = (item: BreadcrumbItem, index: number, isLast: boolean) => {
    const isEllipsis = item.label === '...';

    if (isEllipsis) {
      return (
        <React.Fragment key={`ellipsis-${index}`}>
          <span className="text-gray-400">...</span>
          {!isLast && renderSeparator()}
        </React.Fragment>
      );
    }

    const content = (
      <>
        {item.icon && <span className="mr-1">{item.icon}</span>}
        <span
          className={cn(
            isLast
              ? variant === 'bold'
                ? 'font-bold text-gray-900'
                : 'font-medium text-gray-900'
              : 'text-gray-600 hover:text-gray-900',
            sizeClasses[size]
          )}
        >
          {item.label}
        </span>
      </>
    );

    if (isLast || (!item.href && !item.onClick)) {
      return (
        <React.Fragment key={index}>
          <span
            className={cn(
              'flex items-center',
              isLast && variant === 'bold' && 'font-bold'
            )}
          >
            {content}
          </span>
          {!isLast && renderSeparator()}
        </React.Fragment>
      );
    }

    return (
      <React.Fragment key={index}>
        <a
          href={item.href}
          onClick={(e) => {
            if (item.onClick) {
              e.preventDefault();
              item.onClick();
            }
          }}
          className="flex items-center hover:underline transition-colors"
        >
          {content}
        </a>
        {!isLast && renderSeparator()}
      </React.Fragment>
    );
  };

  return (
    <nav className={cn('flex items-center', className)} aria-label="Breadcrumb">
      {showHome && (
        <>
          <a
            href={homeHref}
            className={cn(
              'flex items-center text-gray-600 hover:text-gray-900 transition-colors',
              sizeClasses[size]
            )}
          >
            <Home className="h-4 w-4" />
          </a>
          {displayItems.length > 0 && renderSeparator()}
        </>
      )}
      {displayItems.map((item, index) =>
        renderItem(item, index, index === displayItems.length - 1)
      )}
    </nav>
  );
};

export default GenericBreadcrumbNav;
