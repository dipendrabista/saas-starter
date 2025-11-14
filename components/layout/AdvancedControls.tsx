/**
 * Advanced Controls Component
 * 
 * Animation speed, spacing, shadows, borders
 */

'use client';

import React, { useState } from 'react';
import { Settings, Zap, Layers, Shadow } from 'lucide-react';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export const AdvancedControls: React.FC<{ className?: string }> = ({ className }) => {
  const { colors } = useColorScheme();
  const [animationSpeed, setAnimationSpeed] = useState<'fast' | 'normal' | 'slow'>('normal');
  const [spacing, setSpacing] = useState<'tight' | 'normal' | 'loose'>('normal');
  const [borderRadius, setBorderRadius] = useState<'none' | 'sm' | 'md' | 'lg'>('md');
  const [shadowIntensity, setShadowIntensity] = useState<'none' | 'sm' | 'md' | 'lg'>('md');

  const applyStyles = () => {
    const root = document.documentElement;
    
    // Animation speed
    const speedMap = { fast: '0.1s', normal: '0.3s', slow: '0.5s' };
    root.style.setProperty('--transition-speed', speedMap[animationSpeed]);
    
    // Spacing
    const spacingMap = { tight: '0.5rem', normal: '1rem', loose: '1.5rem' };
    root.style.setProperty('--spacing-scale', spacingMap[spacing]);
    
    // Border radius
    const radiusMap = { none: '0', sm: '0.25rem', md: '0.5rem', lg: '1rem' };
    root.style.setProperty('--border-radius', radiusMap[borderRadius]);
    
    // Shadow
    const shadowMap = {
      none: 'none',
      sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    };
    root.style.setProperty('--shadow-intensity', shadowMap[shadowIntensity]);
  };

  React.useEffect(() => {
    applyStyles();
  }, [animationSpeed, spacing, borderRadius, shadowIntensity]);

  return (
    <div className={cn('space-y-4 p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800', className)}>
      <div className="flex items-center gap-2">
        <Settings className="h-4 w-4 text-gray-600 dark:text-gray-400" />
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          Advanced Controls
        </h3>
      </div>

      {/* Animation Speed */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300">
          <Zap className="h-3.5 w-3.5" />
          Animation Speed
        </label>
        <div className="flex gap-2">
          {(['fast', 'normal', 'slow'] as const).map((speed) => (
            <button
              key={speed}
              onClick={() => setAnimationSpeed(speed)}
              className={cn(
                'flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors capitalize',
                animationSpeed === speed
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              )}
            >
              {speed}
            </button>
          ))}
        </div>
      </div>

      {/* Spacing */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300">
          <Layers className="h-3.5 w-3.5" />
          Spacing Scale
        </label>
        <div className="flex gap-2">
          {(['tight', 'normal', 'loose'] as const).map((space) => (
            <button
              key={space}
              onClick={() => setSpacing(space)}
              className={cn(
                'flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors capitalize',
                spacing === space
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              )}
            >
              {space}
            </button>
          ))}
        </div>
      </div>

      {/* Border Radius */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
          Border Radius
        </label>
        <div className="flex gap-2">
          {(['none', 'sm', 'md', 'lg'] as const).map((radius) => (
            <button
              key={radius}
              onClick={() => setBorderRadius(radius)}
              className={cn(
                'flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors uppercase',
                borderRadius === radius
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              )}
            >
              {radius}
            </button>
          ))}
        </div>
      </div>

      {/* Shadow Intensity */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300">
          <Shadow className="h-3.5 w-3.5" />
          Shadow Intensity
        </label>
        <div className="flex gap-2">
          {(['none', 'sm', 'md', 'lg'] as const).map((shadow) => (
            <button
              key={shadow}
              onClick={() => setShadowIntensity(shadow)}
              className={cn(
                'flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors uppercase',
                shadowIntensity === shadow
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              )}
            >
              {shadow}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

