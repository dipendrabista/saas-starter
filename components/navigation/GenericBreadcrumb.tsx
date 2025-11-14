'use client';

import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  current?: boolean;
}

export interface GenericBreadcrumbProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  showHome?: boolean;
  homeHref?: string;
  homeLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'outline';
  className?: string;
}

export default function GenericBreadcrumb({
  items,
  separator = <ChevronRight className="h-4 w-4" />,
  showHome = true,
  homeHref = '/',
  homeLabel = 'Home',
  size = 'md',
  variant = 'default',
  className
}: GenericBreadcrumbProps) {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const variantClasses = {
    default: 'bg-white border border-gray-200 rounded-lg px-4 py-2',
    minimal: 'bg-transparent',
    outline: 'bg-gray-50 border border-gray-200 rounded-lg px-4 py-2'
  };

  const linkClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const allItems = showHome 
    ? [{ label: homeLabel, href: homeHref, icon: <Home className="h-4 w-4" /> }, ...items]
    : items;

  return (
    <nav className={cn('flex items-center', variantClasses[variant], sizeClasses[size], className)}>
      <ol className="flex items-center space-x-1">
        {allItems.map((item, index) => {
          const isLast = index === allItems.length - 1;
          const isCurrent = item.current || isLast;

          return (
            <li key={index} className="flex items-center">
              {index > 0 && (
                <span className="mx-2 text-gray-400">
                  {separator}
                </span>
              )}
              
              {item.href && !isCurrent ? (
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-1 text-gray-600 hover:text-gray-900 transition-colors',
                    linkClasses[size]
                  )}
                >
                  {item.icon && (
                    <span className="flex-shrink-0">
                      {item.icon}
                    </span>
                  )}
                  <span>{item.label}</span>
                </Link>
              ) : (
                <span
                  className={cn(
                    'flex items-center gap-1',
                    isCurrent 
                      ? 'text-gray-900 font-medium' 
                      : 'text-gray-600',
                    linkClasses[size]
                  )}
                  aria-current={isCurrent ? 'page' : undefined}
                >
                  {item.icon && (
                    <span className="flex-shrink-0">
                      {item.icon}
                    </span>
                  )}
                  <span>{item.label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
