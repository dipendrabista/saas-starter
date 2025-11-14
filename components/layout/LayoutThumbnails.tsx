/**
 * Layout Thumbnails Component
 * 
 * Grid view of all layouts with thumbnails
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Grid, List, X, Star } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LayoutVariant } from '@/config/layout.config';
import { cn } from '@/lib/utils';

const layoutThumbnails: Record<LayoutVariant, string> = {
  'classic': '📊',
  'minimal': '✨',
  'horizontal': '➡️',
  'compact': '📦',
  'split': '📑',
  'centered': '🎯',
  'dashboard': '📈',
  'dashboard-pro': '📊',
  'workspace': '💼',
  'kanban': '📋',
  'table': '📋',
  'three-column': '📄',
  'command-palette': '⌨️',
  'document': '📄',
  'chat': '💬',
  'calendar': '📅',
  'ai': '🤖',
  'admin-panel': '⚙️',
  'crm': '👥',
  'analytics-dashboard': '📊',
  'file-manager': '📁',
  'saas-landing': '🚀',
  'settings-center': '⚙️',
  'data-grid': '📊',
};

const layoutLabels: Record<LayoutVariant, string> = {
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
  'saas-landing': 'SaaS Landing',
  'settings-center': 'Settings Center',
  'data-grid': 'Data Grid',
};

const layoutCategories: Record<string, LayoutVariant[]> = {
  'Basic': ['classic', 'minimal', 'horizontal', 'compact', 'centered'],
  'Dashboard': ['dashboard', 'dashboard-pro', 'analytics-dashboard', 'admin-panel'],
  'Business': ['crm', 'file-manager'],
  'Workspace': ['workspace', 'three-column', 'split'],
  'Productivity': ['kanban', 'table', 'command-palette', 'data-grid'],
  'Communication': ['chat'],
  'Content & Tools': ['document', 'calendar'],
  'Modern': ['ai', 'saas-landing', 'settings-center'],
};

export const LayoutThumbnails: React.FC<{ 
  onSelect?: (variant: LayoutVariant) => void;
  className?: string;
}> = ({ onSelect, className }) => {
  const { config, setVariant } = useLayout();
  const { colors } = useColorScheme();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<LayoutVariant[]>([]);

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

  const toggleFavorite = (variant: LayoutVariant, e: React.MouseEvent) => {
    e.stopPropagation();
    let newFavorites: LayoutVariant[];
    if (favorites.includes(variant)) {
      newFavorites = favorites.filter(v => v !== variant);
    } else {
      newFavorites = [...favorites, variant];
    }
    setFavorites(newFavorites);
    localStorage.setItem('layout-favorites', JSON.stringify(newFavorites));
  };

  const isFavorite = (variant: LayoutVariant) => favorites.includes(variant);

  const handleSelect = (variant: LayoutVariant) => {
    setVariant(variant);
    onSelect?.(variant);
  };

  const variants = Object.keys(layoutThumbnails) as LayoutVariant[];
  const filteredVariants = selectedCategory
    ? layoutCategories[selectedCategory] || variants
    : variants;

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          All Layouts
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={cn(
              'p-1.5 rounded transition-colors',
              viewMode === 'grid'
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
            )}
          >
            <Grid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              'p-1.5 rounded transition-colors',
              viewMode === 'list'
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
            )}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className={cn(
            'px-2.5 py-1 text-xs font-medium rounded-lg transition-colors',
            !selectedCategory
              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          )}
        >
          All
        </button>
        {Object.keys(layoutCategories).map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={cn(
              'px-2.5 py-1 text-xs font-medium rounded-lg transition-colors',
              selectedCategory === category
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            {category}
          </button>
        ))}
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredVariants.map((variant) => (
            <button
              key={variant}
              onClick={() => handleSelect(variant)}
              className={cn(
                'p-4 rounded-lg border-2 transition-all text-center relative',
                'hover:shadow-md hover:scale-105',
                config.variant === variant
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
              )}
            >
              <button
                onClick={(e) => toggleFavorite(variant, e)}
                className={cn(
                  'absolute top-2 right-2 p-1 rounded transition-colors',
                  'hover:bg-gray-100 dark:hover:bg-gray-700'
                )}
                title={isFavorite(variant) ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Star className={cn(
                  'h-4 w-4',
                  isFavorite(variant)
                    ? 'text-yellow-500 fill-yellow-500'
                    : 'text-gray-400'
                )} />
              </button>
              <div className="text-3xl mb-2">{layoutThumbnails[variant]}</div>
              <div className={cn(
                'text-xs font-medium',
                config.variant === variant
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-gray-700 dark:text-gray-300'
              )}>
                {layoutLabels[variant]}
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredVariants.map((variant) => (
            <button
              key={variant}
              onClick={() => handleSelect(variant)}
              className={cn(
                'w-full flex items-center gap-3 p-3 rounded-lg border transition-all relative',
                'hover:shadow-sm',
                config.variant === variant
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
              )}
            >
              <button
                onClick={(e) => toggleFavorite(variant, e)}
                className={cn(
                  'absolute top-2 right-2 p-1 rounded transition-colors z-10',
                  'hover:bg-gray-100 dark:hover:bg-gray-700'
                )}
                title={isFavorite(variant) ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Star className={cn(
                  'h-4 w-4',
                  isFavorite(variant)
                    ? 'text-yellow-500 fill-yellow-500'
                    : 'text-gray-400'
                )} />
              </button>
              <span className="text-2xl">{layoutThumbnails[variant]}</span>
              <span className={cn(
                'text-sm font-medium flex-1 text-left',
                config.variant === variant
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-gray-700 dark:text-gray-300'
              )}>
                {layoutLabels[variant]}
              </span>
              {config.variant === variant && (
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

