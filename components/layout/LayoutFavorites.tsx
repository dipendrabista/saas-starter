/**
 * Layout Favorites Component
 * 
 * Bookmark and manage favorite layouts
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Star, StarOff, X } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { LayoutVariant } from '@/config/layout.config';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export const LayoutFavorites: React.FC<{ className?: string }> = ({ className }) => {
  const { config, setVariant } = useLayout();
  const { colors } = useColorScheme();
  const [favorites, setFavorites] = useState<LayoutVariant[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = () => {
    const saved = localStorage.getItem('layout-favorites');
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load favorites:', e);
      }
    }
  };

  const saveFavorites = (newFavorites: LayoutVariant[]) => {
    localStorage.setItem('layout-favorites', JSON.stringify(newFavorites));
    setFavorites(newFavorites);
  };

  const toggleFavorite = (variant: LayoutVariant) => {
    if (favorites.includes(variant)) {
      saveFavorites(favorites.filter(v => v !== variant));
    } else {
      saveFavorites([...favorites, variant]);
    }
  };

  const isFavorite = (variant: LayoutVariant) => favorites.includes(variant);

  const selectLayout = (variant: LayoutVariant) => {
    setVariant(variant);
    setIsOpen(false);
  };

  const removeFavorite = (variant: LayoutVariant, e: React.MouseEvent) => {
    e.stopPropagation();
    saveFavorites(favorites.filter(v => v !== variant));
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          'fixed bottom-44 right-4 z-50 p-3 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700',
          'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors',
          className
        )}
        title="Favorites"
      >
        <Star className={cn(
          'h-5 w-5',
          favorites.length > 0 && 'fill-yellow-400 text-yellow-400'
        )} />
        {favorites.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-yellow-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {favorites.length}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className={cn('fixed bottom-4 right-4 z-50 w-80 max-h-[60vh] bg-white dark:bg-gray-900 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 flex flex-col', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            Favorite Layouts
          </h3>
          {favorites.length > 0 && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              ({favorites.length})
            </span>
          )}
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick Toggle Current Layout */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
        <button
          onClick={() => toggleFavorite(config.variant)}
          className={cn(
            'w-full flex items-center justify-between p-2 rounded-lg transition-colors',
            'hover:bg-gray-100 dark:hover:bg-gray-700'
          )}
        >
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {isFavorite(config.variant) ? 'Remove from Favorites' : 'Add to Favorites'}
          </span>
          {isFavorite(config.variant) ? (
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
          ) : (
            <StarOff className="h-4 w-4 text-gray-400" />
          )}
        </button>
      </div>

      {/* Favorites List */}
      <div className="flex-1 overflow-y-auto p-2">
        {favorites.length === 0 ? (
          <div className="text-center py-8">
            <StarOff className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No favorite layouts yet
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Click the star to add layouts to favorites
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {favorites.map((variant) => (
              <button
                key={variant}
                onClick={() => selectLayout(variant)}
                className={cn(
                  'w-full flex items-center justify-between p-3 rounded-lg transition-colors text-left',
                  'hover:bg-gray-50 dark:hover:bg-gray-800',
                  config.variant === variant && 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                )}
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 flex-shrink-0" />
                  <span className={cn(
                    'text-sm font-medium truncate',
                    config.variant === variant
                      ? 'text-blue-700 dark:text-blue-400'
                      : 'text-gray-700 dark:text-gray-300'
                  )}>
                    {variant.charAt(0).toUpperCase() + variant.slice(1).replace(/-/g, ' ')}
                  </span>
                </div>
                <button
                  onClick={(e) => removeFavorite(variant, e)}
                  className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded text-red-600 dark:text-red-400 flex-shrink-0"
                  title="Remove from favorites"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {favorites.length > 0 && (
        <div className="p-3 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => {
              if (confirm('Remove all favorites?')) {
                saveFavorites([]);
              }
            }}
            className="w-full px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            Clear All Favorites
          </button>
        </div>
      )}
    </div>
  );
};

