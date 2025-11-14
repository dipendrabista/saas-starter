/**
 * Theme Switcher Component
 * 
 * Component for switching themes
 */

'use client';

import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { ThemeMode } from '@/config/layout.config';
import { cn } from '@/lib/utils';

export interface ThemeSwitcherProps {
  variant?: 'button' | 'select' | 'toggle';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  variant = 'button',
  size = 'md',
  className,
}) => {
  const { config, setTheme } = useLayout();

  const sizeClasses = {
    sm: 'h-8 px-2 text-xs',
    md: 'h-10 px-3 text-sm',
    lg: 'h-12 px-4 text-base',
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  const themes: { mode: ThemeMode; icon: React.ReactNode; label: string }[] = [
    { mode: 'light', icon: <Sun className={iconSizes[size]} />, label: 'Light' },
    { mode: 'dark', icon: <Moon className={iconSizes[size]} />, label: 'Dark' },
    { mode: 'system', icon: <Monitor className={iconSizes[size]} />, label: 'System' },
  ];

  if (variant === 'select') {
    return (
      <select
        value={config.theme.mode}
        onChange={(e) => setTheme(e.target.value as ThemeMode)}
        className={cn(
          'border border-gray-300 rounded-md bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500',
          sizeClasses[size],
          className
        )}
      >
        {themes.map((theme) => (
          <option key={theme.mode} value={theme.mode}>
            {theme.label}
          </option>
        ))}
      </select>
    );
  }

  if (variant === 'toggle') {
    const currentIndex = themes.findIndex(t => t.mode === config.theme.mode);
    const safeIndex = currentIndex >= 0 ? currentIndex : 0;
    const nextIndex = (safeIndex + 1) % themes.length;
    const nextTheme = themes[nextIndex];
    const currentTheme = themes[safeIndex];

    if (!nextTheme || !currentTheme) {
      return null;
    }

    return (
      <button
        onClick={() => setTheme(nextTheme.mode)}
        className={cn(
          'p-2 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors',
          className
        )}
        title={`Switch to ${nextTheme.label}`}
      >
        {currentTheme.icon}
      </button>
    );
  }

  // Button variant (default)
  return (
    <div className={cn('flex items-center space-x-1 bg-gray-100 dark:bg-gray-800 rounded-md p-1', className)}>
      {themes.map((theme) => (
        <button
          key={theme.mode}
          onClick={() => setTheme(theme.mode)}
          className={cn(
            'flex items-center space-x-1 rounded px-2 py-1 transition-colors',
            sizeClasses[size],
            config.theme.mode === theme.mode
              ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
          )}
          title={theme.label}
        >
          {theme.icon}
          <span className="hidden sm:inline">{theme.label}</span>
        </button>
      ))}
    </div>
  );
};

export default ThemeSwitcher;
