/**
 * useColorScheme Hook
 * 
 * Hook to get color scheme classes dynamically
 */

import { useLayout } from '@/context/LayoutProvider';
import { ColorScheme } from '@/config/layout.config';

export const useColorScheme = () => {
  const { config } = useLayout();
  const scheme = (config.theme.colorScheme || 'blue') as ColorScheme;

  const getColors = (): {
    bg: string;
    bgLight: string;
    bgDark: string;
    text: string;
    textDark: string;
    border: string;
    borderDark: string;
    hover: string;
    hoverDark: string;
    ring: string;
    badge: string;
    active: string;
    activeDark: string;
  } => {
    const colors: Record<ColorScheme, {
      bg: string;
      bgLight: string;
      bgDark: string;
      text: string;
      textDark: string;
      border: string;
      borderDark: string;
      hover: string;
      hoverDark: string;
      ring: string;
      badge: string;
      active: string;
      activeDark: string;
    }> = {
      blue: {
        bg: 'bg-blue-500',
        bgLight: 'bg-blue-50',
        bgDark: 'bg-blue-900/20',
        text: 'text-blue-600',
        textDark: 'text-blue-400',
        border: 'border-blue-200',
        borderDark: 'border-blue-800',
        hover: 'hover:bg-blue-600',
        hoverDark: 'hover:bg-blue-700',
        ring: 'focus:ring-blue-500',
        badge: 'bg-blue-500',
        active: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
        activeDark: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
      },
      purple: {
        bg: 'bg-purple-500',
        bgLight: 'bg-purple-50',
        bgDark: 'bg-purple-900/20',
        text: 'text-purple-600',
        textDark: 'text-purple-400',
        border: 'border-purple-200',
        borderDark: 'border-purple-800',
        hover: 'hover:bg-purple-600',
        hoverDark: 'hover:bg-purple-700',
        ring: 'focus:ring-purple-500',
        badge: 'bg-purple-500',
        active: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
        activeDark: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
      },
      green: {
        bg: 'bg-green-500',
        bgLight: 'bg-green-50',
        bgDark: 'bg-green-900/20',
        text: 'text-green-600',
        textDark: 'text-green-400',
        border: 'border-green-200',
        borderDark: 'border-green-800',
        hover: 'hover:bg-green-600',
        hoverDark: 'hover:bg-green-700',
        ring: 'focus:ring-green-500',
        badge: 'bg-green-500',
        active: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
        activeDark: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
      },
      red: {
        bg: 'bg-red-500',
        bgLight: 'bg-red-50',
        bgDark: 'bg-red-900/20',
        text: 'text-red-600',
        textDark: 'text-red-400',
        border: 'border-red-200',
        borderDark: 'border-red-800',
        hover: 'hover:bg-red-600',
        hoverDark: 'hover:bg-red-700',
        ring: 'focus:ring-red-500',
        badge: 'bg-red-500',
        active: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
        activeDark: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
      },
      orange: {
        bg: 'bg-orange-500',
        bgLight: 'bg-orange-50',
        bgDark: 'bg-orange-900/20',
        text: 'text-orange-600',
        textDark: 'text-orange-400',
        border: 'border-orange-200',
        borderDark: 'border-orange-800',
        hover: 'hover:bg-orange-600',
        hoverDark: 'hover:bg-orange-700',
        ring: 'focus:ring-orange-500',
        badge: 'bg-orange-500',
        active: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400',
        activeDark: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300',
      },
      pink: {
        bg: 'bg-pink-500',
        bgLight: 'bg-pink-50',
        bgDark: 'bg-pink-900/20',
        text: 'text-pink-600',
        textDark: 'text-pink-400',
        border: 'border-pink-200',
        borderDark: 'border-pink-800',
        hover: 'hover:bg-pink-600',
        hoverDark: 'hover:bg-pink-700',
        ring: 'focus:ring-pink-500',
        badge: 'bg-pink-500',
        active: 'bg-pink-50 dark:bg-pink-900/20 text-pink-600 dark:text-pink-400',
        activeDark: 'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300',
      },
      indigo: {
        bg: 'bg-indigo-500',
        bgLight: 'bg-indigo-50',
        bgDark: 'bg-indigo-900/20',
        text: 'text-indigo-600',
        textDark: 'text-indigo-400',
        border: 'border-indigo-200',
        borderDark: 'border-indigo-800',
        hover: 'hover:bg-indigo-600',
        hoverDark: 'hover:bg-indigo-700',
        ring: 'focus:ring-indigo-500',
        badge: 'bg-indigo-500',
        active: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400',
        activeDark: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300',
      },
      teal: {
        bg: 'bg-teal-500',
        bgLight: 'bg-teal-50',
        bgDark: 'bg-teal-900/20',
        text: 'text-teal-600',
        textDark: 'text-teal-400',
        border: 'border-teal-200',
        borderDark: 'border-teal-800',
        hover: 'hover:bg-teal-600',
        hoverDark: 'hover:bg-teal-700',
        ring: 'focus:ring-teal-500',
        badge: 'bg-teal-500',
        active: 'bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400',
        activeDark: 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300',
      },
      cyan: {
        bg: 'bg-cyan-500',
        bgLight: 'bg-cyan-50',
        bgDark: 'bg-cyan-900/20',
        text: 'text-cyan-600',
        textDark: 'text-cyan-400',
        border: 'border-cyan-200',
        borderDark: 'border-cyan-800',
        hover: 'hover:bg-cyan-600',
        hoverDark: 'hover:bg-cyan-700',
        ring: 'focus:ring-cyan-500',
        badge: 'bg-cyan-500',
        active: 'bg-cyan-50 dark:bg-cyan-900/20 text-cyan-600 dark:text-cyan-400',
        activeDark: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300',
      },
      amber: {
        bg: 'bg-amber-500',
        bgLight: 'bg-amber-50',
        bgDark: 'bg-amber-900/20',
        text: 'text-amber-600',
        textDark: 'text-amber-400',
        border: 'border-amber-200',
        borderDark: 'border-amber-800',
        hover: 'hover:bg-amber-600',
        hoverDark: 'hover:bg-amber-700',
        ring: 'focus:ring-amber-500',
        badge: 'bg-amber-500',
        active: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
        activeDark: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300',
      },
    };

    return colors[scheme] || colors.blue;
  };

  const colors = getColors();

  return {
    scheme,
    colors,
  };
};

