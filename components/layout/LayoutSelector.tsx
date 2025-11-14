/**
 * Layout Selector Component
 * 
 * Dropdown component for selecting layout variants
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Layout, Search, X, Star } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LayoutVariant } from '@/config/layout.config';
import { cn } from '@/lib/utils';

export interface LayoutSelectorProps {
  variant?: 'dropdown' | 'select' | 'compact';
  showLabel?: boolean;
  className?: string;
}

export const LayoutSelector: React.FC<LayoutSelectorProps> = ({
  variant = 'dropdown',
  showLabel = true,
  className,
}) => {
  const { config, setVariant } = useLayout();
  const { colors } = useColorScheme();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<LayoutVariant[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('layout-favorites');
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load favorites:', e);
      }
    }
  }, []);

  const variants: LayoutVariant[] = [
    'classic',
    'minimal',
    'horizontal',
    'compact',
    'split',
    'centered',
    'dashboard',
    'dashboard-pro',
    'workspace',
    'kanban',
    'table',
    'three-column',
    'command-palette',
    'document',
    'chat',
    'calendar',
    'ai',
    'admin-panel',
    'crm',
    'analytics-dashboard',
    'file-manager',
    'saas-landing',
    'company-portfolio',
    'settings-center',
    'data-grid',
  ];

  const variantLabels: Record<LayoutVariant, string> = {
    'classic': 'Classic',
    'minimal': 'Minimal',
    'horizontal': 'Horizontal',
    'compact': 'Compact',
    'split': 'Split',
    'centered': 'Centered',
    'dashboard': 'Dashboard',
    'dashboard-pro': 'Dashboard Pro',
    'workspace': 'Workspace',
    'kanban': 'Kanban',
    'table': 'Table',
    'three-column': 'Three Column',
    'command-palette': 'Command Palette',
    'document': 'Document',
    'chat': 'Chat',
    'calendar': 'Calendar',
    'ai': 'AI Assistant',
    'admin-panel': 'Admin Panel',
    'crm': 'CRM Dashboard',
    'analytics-dashboard': 'Analytics Dashboard',
    'file-manager': 'File Manager',
    'saas-landing': 'SaaS Landing Page',
    'company-portfolio': 'Company Portfolio & Profile',
    'settings-center': 'Settings Center',
    'data-grid': 'Data Grid',
  };

  // Group layouts by category
  const layoutCategories = {
    'Basic': ['classic', 'minimal', 'horizontal', 'compact', 'centered'],
    'Dashboard': ['dashboard', 'dashboard-pro', 'analytics-dashboard', 'admin-panel'],
    'Business': ['crm', 'file-manager'],
    'Workspace': ['workspace', 'three-column', 'split'],
    'Productivity': ['kanban', 'table', 'command-palette', 'data-grid'],
    'Communication': ['chat'],
    'Content & Tools': ['document', 'calendar'],
    'Modern': ['ai', 'saas-landing', 'company-portfolio', 'settings-center'],
  };

  const filteredVariants = variants.filter(v => 
    variantLabels[v].toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  if (variant === 'select') {
    return (
      <div className={cn('flex flex-col space-y-1', className)}>
        {showLabel && (
          <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
            Layout
          </label>
        )}
        <select
          value={config.variant}
          onChange={(e) => setVariant(e.target.value as LayoutVariant)}
          className={cn(
            'px-3 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-md',
            'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100',
            `focus:outline-none focus:ring-2 ${colors.ring} focus:${colors.border}`
          )}
        >
          {variants.map((variant) => (
            <option key={variant} value={variant}>
              {variantLabels[variant]}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <select
        value={config.variant}
        onChange={(e) => setVariant(e.target.value as LayoutVariant)}
        className={cn(
          'px-2 py-1 text-xs border border-gray-300 dark:border-gray-700 rounded',
          'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100',
          'focus:outline-none focus:ring-1 focus:ring-blue-500',
          className
        )}
        title="Select Layout"
      >
        {variants.map((variant) => (
          <option key={variant} value={variant}>
            {variantLabels[variant]}
          </option>
        ))}
      </select>
    );
  }

  // Enhanced Dropdown variant with search
  return (
    <div className={cn('relative', className)} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center justify-between w-full pl-2 sm:pl-3 pr-6 sm:pr-8 py-1.5 sm:py-2 text-xs sm:text-sm font-medium',
          'border border-gray-300 dark:border-gray-700 rounded-md sm:rounded-lg',
          'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100',
          'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
          'hover:border-gray-400 dark:hover:border-gray-600 transition-colors',
          'min-w-[100px] sm:min-w-[180px] text-left'
        )}
      >
        <span className="truncate">{variantLabels[config.variant]}</span>
        <ChevronDown className={cn(
          'h-4 w-4 text-gray-500 dark:text-gray-400 ml-2 flex-shrink-0 transition-transform',
          isOpen && 'transform rotate-180'
        )} />
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-80 sm:w-96 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg shadow-xl max-h-[500px] flex flex-col">
          {/* Search Input */}
          <div className="p-3 border-b border-gray-200 dark:border-gray-700">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search layouts..."
                className="w-full pl-9 pr-9 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                >
                  <X className="h-3 w-3 text-gray-400" />
                </button>
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {filteredVariants.length} of {variants.length} layouts
            </p>
          </div>

          {/* Options List */}
          <div className="overflow-y-auto flex-1 p-2">
            {searchQuery ? (
              // Show filtered results when searching
              <div className="space-y-1">
                {filteredVariants.map((variant) => (
                  <button
                    key={variant}
                    onClick={() => {
                      setVariant(variant);
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                    className={cn(
                      'w-full text-left px-3 py-2 text-sm rounded-lg transition-colors',
                      config.variant === variant
                        ? `${colors.bgLight} dark:${colors.bgDark} ${colors.text} dark:${colors.textDark}`
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    )}
                  >
                    {variantLabels[variant]}
                  </button>
                ))}
              </div>
            ) : (
              // Show categorized when not searching
              <div className="space-y-4">
                {/* Favorites Section */}
                {favorites.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-2 mb-1 flex items-center gap-2">
                      <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                      Favorites
                    </h4>
                    <div className="space-y-1">
                      {favorites.map((variant) => (
                        <button
                          key={variant}
                          onClick={() => {
                            setVariant(variant);
                            setIsOpen(false);
                          }}
                          className={cn(
                            'w-full text-left px-3 py-2 text-sm rounded-lg transition-colors flex items-center justify-between',
                            config.variant === variant
                              ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                          )}
                        >
                          <span>{variantLabels[variant]}</span>
                          <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Categories */}
                {Object.entries(layoutCategories).map(([category, categoryVariants]) => {
                  const availableVariants = categoryVariants.filter(v => variants.includes(v as LayoutVariant));
                  if (availableVariants.length === 0) return null;

                  return (
                    <div key={category}>
                      <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-2 mb-1">
                        {category}
                      </h4>
                      <div className="space-y-1">
                        {availableVariants.map((variant) => (
                          <button
                            key={variant}
                            onClick={() => {
                              setVariant(variant as LayoutVariant);
                              setIsOpen(false);
                            }}
                            className={cn(
                              'w-full text-left px-3 py-2 text-sm rounded-lg transition-colors',
                              config.variant === variant
                                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                            )}
                          >
                            {variantLabels[variant as LayoutVariant]}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {filteredVariants.length === 0 && (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400 text-sm">
                No layouts found matching "{searchQuery}"
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LayoutSelector;
