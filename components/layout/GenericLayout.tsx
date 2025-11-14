/**
 * Generic Layout Component
 * 
 * Advanced layout with validation and theme support
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface GenericLayoutProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  sidebar?: React.ReactNode;
  showSidebar?: boolean;
  sidebarPosition?: 'left' | 'right';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
}

export default function GenericLayout({
  children,
  header,
  footer,
  sidebar,
  showSidebar = false,
  sidebarPosition = 'left',
  size = 'md',
  variant = 'default',
  theme = 'default',
  className
}: GenericLayoutProps) {
  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-4xl',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl'
  };

  const variantClasses = {
    default: 'bg-white',
    primary: 'bg-blue-50',
    success: 'bg-green-50',
    warning: 'bg-yellow-50',
    error: 'bg-red-50'
  };

  return (
    <div className={cn(
      'min-h-screen flex flex-col',
      variantClasses[theme],
      className
    )}>
      {/* Header */}
      {header && (
        <header className="flex-shrink-0">
          {header}
        </header>
      )}

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Sidebar */}
        {showSidebar && sidebar && sidebarPosition === 'left' && (
          <aside className="flex-shrink-0 w-64">
            {sidebar}
          </aside>
        )}

        {/* Content */}
        <main className={cn(
          'flex-1 flex flex-col',
          sizeClasses[size],
          'mx-auto w-full'
        )}>
          {children}
        </main>

        {/* Right Sidebar */}
        {showSidebar && sidebar && sidebarPosition === 'right' && (
          <aside className="flex-shrink-0 w-64">
            {sidebar}
          </aside>
        )}
      </div>

      {/* Footer */}
      {footer && (
        <footer className="flex-shrink-0">
          {footer}
        </footer>
      )}
    </div>
  );
}
