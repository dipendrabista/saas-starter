/**
 * Generic Navbar Component
 * 
 * Advanced navbar with validation and theme support
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Menu, X } from 'lucide-react';

export interface NavbarLink {
  label: string;
  href: string;
  external?: boolean;
  active?: boolean;
}

export interface NavbarBrand {
  label: string;
  href: string;
  icon?: React.ReactNode;
}

export interface GenericNavbarProps {
  brand?: NavbarBrand;
  links?: NavbarLink[];
  showMobileMenu?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  children?: React.ReactNode;
}

export default function GenericNavbar({
  brand,
  links = [],
  showMobileMenu = true,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  children
}: GenericNavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const sizeClasses = {
    sm: 'h-12 px-4',
    md: 'h-16 px-6',
    lg: 'h-20 px-8'
  };

  const variantClasses = {
    default: 'bg-white border-b border-gray-200',
    primary: 'bg-blue-600 text-white',
    success: 'bg-green-600 text-white',
    warning: 'bg-yellow-600 text-white',
    error: 'bg-red-600 text-white'
  };

  const linkSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const brandSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl'
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav className={cn(
      'w-full',
      sizeClasses[size],
      variantClasses[theme],
      className
    )}>
      <div className="flex items-center justify-between h-full">
        {/* Brand */}
        {brand && (
          <a
            href={brand.href}
            className={cn(
              'flex items-center gap-2 font-bold',
              brandSizeClasses[size]
            )}
          >
            {brand.icon && (
              <div className="flex-shrink-0">
                {brand.icon}
              </div>
            )}
            {brand.label}
          </a>
        )}

        {/* Desktop Links */}
        {links.length > 0 && (
          <div className="hidden md:flex items-center gap-6">
            {links.map((link, index) => (
              <a
                key={index}
                href={link.href}
                target={link.external ? '_blank' : undefined}
                rel={link.external ? 'noopener noreferrer' : undefined}
                className={cn(
                  'hover:opacity-80 transition-opacity',
                  linkSizeClasses[size],
                  link.active && 'font-semibold'
                )}
              >
                {link.label}
              </a>
            ))}
          </div>
        )}

        {/* Children (Actions, etc.) */}
        {children && (
          <div className="hidden md:flex items-center gap-4">
            {children}
          </div>
        )}

        {/* Mobile Menu Button */}
        {showMobileMenu && (links.length > 0 || children) && (
          <button
            onClick={toggleMobileMenu}
            className="md:hidden p-2 rounded-md hover:bg-opacity-10 hover:bg-white transition-colors"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        )}
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && showMobileMenu && (links.length > 0 || children) && (
        <div className="md:hidden border-t border-opacity-20 border-white mt-2 pt-4">
          {/* Mobile Links */}
          {links.length > 0 && (
            <div className="space-y-2 mb-4">
              {links.map((link, index) => (
                <a
                  key={index}
                  href={link.href}
                  target={link.external ? '_blank' : undefined}
                  rel={link.external ? 'noopener noreferrer' : undefined}
                  className={cn(
                    'block py-2 hover:opacity-80 transition-opacity',
                    linkSizeClasses[size],
                    link.active && 'font-semibold'
                  )}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}

          {/* Mobile Children */}
          {children && (
            <div className="space-y-2">
              {children}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
