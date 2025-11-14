/**
 * Color Scheme Switcher Component
 * 
 * Component for switching color schemes
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { ColorScheme } from '@/config/layout.config';
import { cn } from '@/lib/utils';
import { Palette } from 'lucide-react';

export interface ColorSchemeSwitcherProps {
  variant?: 'button' | 'select' | 'grid';
  className?: string;
}

const colorSchemes: Array<{ value: ColorScheme; label: string; color: string }> = [
  { value: 'blue', label: 'Blue', color: 'bg-blue-500' },
  { value: 'purple', label: 'Purple', color: 'bg-purple-500' },
  { value: 'green', label: 'Green', color: 'bg-green-500' },
  { value: 'red', label: 'Red', color: 'bg-red-500' },
  { value: 'orange', label: 'Orange', color: 'bg-orange-500' },
  { value: 'pink', label: 'Pink', color: 'bg-pink-500' },
  { value: 'indigo', label: 'Indigo', color: 'bg-indigo-500' },
  { value: 'teal', label: 'Teal', color: 'bg-teal-500' },
  { value: 'cyan', label: 'Cyan', color: 'bg-cyan-500' },
  { value: 'amber', label: 'Amber', color: 'bg-amber-500' },
];

export const ColorSchemeSwitcher: React.FC<ColorSchemeSwitcherProps> = ({
  variant = 'button',
  className,
}) => {
  const { config, setColorScheme } = useLayout();
  const currentScheme = config.theme.colorScheme || 'blue';

  if (variant === 'select') {
    return (
      <select
        value={currentScheme}
        onChange={(e) => setColorScheme(e.target.value as ColorScheme)}
        className={cn(
          'px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 dark:border-gray-700 rounded-md sm:rounded-lg',
          'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100',
          'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
          className
        )}
      >
        {colorSchemes.map((scheme) => (
          <option key={scheme.value} value={scheme.value}>
            {scheme.label}
          </option>
        ))}
      </select>
    );
  }

  if (variant === 'grid') {
    return (
      <div className={cn('grid grid-cols-5 gap-2', className)}>
        {colorSchemes.map((scheme) => (
          <button
            key={scheme.value}
            onClick={() => setColorScheme(scheme.value)}
            className={cn(
              'h-8 w-8 rounded-md border-2 transition-all',
              scheme.color,
              currentScheme === scheme.value
                ? 'border-gray-900 dark:border-white scale-110 ring-2 ring-offset-2 ring-gray-400'
                : 'border-gray-300 dark:border-gray-600 hover:scale-105'
            )}
            title={scheme.label}
          />
        ))}
      </div>
    );
  }

  // Button variant with dropdown
  return (
    <div className="relative group">
      <button
        className={cn(
          'p-2 rounded-md border border-gray-300 dark:border-gray-700',
          'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors',
          className
        )}
        title="Change color scheme"
      >
        <Palette className="h-4 w-4 sm:h-5 sm:w-5" />
      </button>
      <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg shadow-xl p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
        <div className="grid grid-cols-5 gap-2">
          {colorSchemes.map((scheme) => (
            <button
              key={scheme.value}
              onClick={() => setColorScheme(scheme.value)}
              className={cn(
                'h-8 w-8 rounded-md border-2 transition-all',
                scheme.color,
                currentScheme === scheme.value
                  ? 'border-gray-900 dark:border-white scale-110 ring-2 ring-offset-2 ring-gray-400'
                  : 'border-gray-300 dark:border-gray-600 hover:scale-105'
              )}
              title={scheme.label}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ColorSchemeSwitcher;

