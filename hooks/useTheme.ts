import { useTheme as useNextTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { colorSchemes, type ColorScheme } from '@/components/common/ColorPicker';

export function useTheme() {
  const { theme, setTheme, resolvedTheme, themes } = useNextTheme();
  const [mounted, setMounted] = useState(false);
  const [colorScheme, setColorScheme] = useState<ColorScheme>('blue');

  useEffect(() => {
    setMounted(true);
    // Load saved color scheme from localStorage
    const savedColorScheme = localStorage.getItem('color-scheme') as ColorScheme;
    if (savedColorScheme && colorSchemes[savedColorScheme]) {
      setColorScheme(savedColorScheme);
      applyColorScheme(savedColorScheme);
    }
  }, []);

  const applyColorScheme = (scheme: ColorScheme) => {
    const colors = colorSchemes[scheme];
    const root = document.documentElement;
    
    // Apply primary colors
    root.style.setProperty('--primary', colors.primary);
    root.style.setProperty('--primary-foreground', colors.primaryForeground);
    root.style.setProperty('--accent', colors.accent);
    root.style.setProperty('--accent-foreground', colors.accentForeground);
    
    // Update ring color to match primary
    root.style.setProperty('--ring', colors.primary);
  };

  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
    } else if (theme === 'dark') {
      setTheme('system');
    } else {
      setTheme('light');
    }
  };

  const setSpecificTheme = (newTheme: string) => {
    setTheme(newTheme);
  };

  const setSpecificColorScheme = (scheme: ColorScheme) => {
    setColorScheme(scheme);
    applyColorScheme(scheme);
    localStorage.setItem('color-scheme', scheme);
  };

  const isDark = resolvedTheme === 'dark';
  const isLight = resolvedTheme === 'light';
  const isSystem = theme === 'system';

  return {
    theme,
    setTheme: setSpecificTheme,
    resolvedTheme,
    toggleTheme,
    isDark,
    isLight,
    isSystem,
    mounted,
    themes,
    colorScheme,
    setColorScheme: setSpecificColorScheme,
  };
}
