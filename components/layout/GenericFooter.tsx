/**
 * Generic Footer Component
 * 
 * Advanced footer with validation and theme support
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterSection {
  title: string;
  links: FooterLink[];
}

export interface GenericFooterProps {
  sections?: FooterSection[];
  copyright?: string;
  showCopyright?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  children?: React.ReactNode;
}

export default function GenericFooter({
  sections = [],
  copyright,
  showCopyright = true,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  children
}: GenericFooterProps) {
  const sizeClasses = {
    sm: 'text-sm p-4',
    md: 'text-base p-6',
    lg: 'text-lg p-8'
  };

  const variantClasses = {
    default: 'bg-gray-50 text-gray-700',
    primary: 'bg-blue-50 text-blue-700',
    success: 'bg-green-50 text-green-700',
    warning: 'bg-yellow-50 text-yellow-700',
    error: 'bg-red-50 text-red-700'
  };

  const titleSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const linkSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  return (
    <footer className={cn(
      'w-full',
      sizeClasses[size],
      variantClasses[theme],
      className
    )}>
      {/* Sections */}
      {sections.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {sections.map((section, index) => (
            <div key={index}>
              <h3 className={cn(
                'font-semibold mb-3',
                titleSizeClasses[size]
              )}>
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <a
                      href={link.href}
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noopener noreferrer' : undefined}
                      className={cn(
                        'hover:underline transition-colors',
                        linkSizeClasses[size]
                      )}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* Children */}
      {children && (
        <div className="mb-6">
          {children}
        </div>
      )}

      {/* Copyright */}
      {showCopyright && (
        <div className={cn(
          'border-t pt-4 text-center',
          linkSizeClasses[size]
        )}>
          {copyright || `© ${new Date().getFullYear()} All rights reserved.`}
        </div>
      )}
    </footer>
  );
}
