/**
 * Layout Provider Context
 * 
 * Context provider for layout system
 */

'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LayoutConfig, LayoutVariant, ThemeMode, ColorScheme, defaultLayoutConfig } from '@/config/layout.config';

interface LayoutContextType {
  config: LayoutConfig;
  setConfig: (config: Partial<LayoutConfig>) => void;
  setVariant: (variant: LayoutVariant) => void;
  setTheme: (mode: ThemeMode) => void;
  setColorScheme: (scheme: ColorScheme) => void;
  toggleSidebar: () => void;
  toggleSidebarMini: () => void;
  toggleFooter: () => void;
  updateConfig: (updates: Partial<LayoutConfig>) => void;
}

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

export const useLayout = () => {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error('useLayout must be used within LayoutProvider');
  }
  return context;
};

interface LayoutProviderProps {
  children: React.ReactNode;
  initialConfig?: Partial<LayoutConfig>;
}

export const LayoutProvider: React.FC<LayoutProviderProps> = ({
  children,
  initialConfig,
}) => {
  const [config, setConfigState] = useState<LayoutConfig>({
    ...defaultLayoutConfig,
    ...initialConfig,
  });

  // Load from localStorage on mount and detect mobile
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Auto-collapse sidebar on mobile
      const isMobile = window.innerWidth < 768;
      if (isMobile) {
        setConfigState(prev => ({
          ...prev,
          sidebar: { ...prev.sidebar, collapsed: true },
        }));
      }

      const saved = localStorage.getItem('layout-config');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          // Override sidebar collapsed state on mobile
          if (isMobile && parsed.sidebar) {
            parsed.sidebar.collapsed = true;
          }
          setConfigState(prev => ({ ...prev, ...parsed }));
        } catch (e) {
          console.error('Failed to load layout config:', e);
        }
      }
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('layout-config', JSON.stringify(config));
    }
  }, [config]);

  // Apply theme
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const root = document.documentElement;
      
      // Apply dark/light mode
      if (config.theme.mode === 'dark') {
        root.classList.add('dark');
      } else if (config.theme.mode === 'light') {
        root.classList.remove('dark');
      } else {
        // System theme
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }

      // Apply color scheme
      const colorScheme = config.theme.colorScheme || 'blue';
      root.setAttribute('data-color-scheme', colorScheme);
      
      // Remove old color scheme classes
      const colorSchemes = ['blue', 'purple', 'green', 'red', 'orange', 'pink', 'indigo', 'teal', 'cyan', 'amber'];
      colorSchemes.forEach(scheme => {
        root.classList.remove(`color-scheme-${scheme}`);
      });
      
      // Add new color scheme class
      root.classList.add(`color-scheme-${colorScheme}`);
    }
  }, [config.theme.mode, config.theme.colorScheme]);

  const setConfig = useCallback((updates: Partial<LayoutConfig>) => {
    setConfigState(prev => ({ ...prev, ...updates }));
  }, []);

  const setVariant = useCallback((variant: LayoutVariant) => {
    setConfigState(prev => ({
      ...prev,
      variant,
    }));
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setConfigState(prev => ({
      ...prev,
      theme: { ...prev.theme, mode },
    }));
  }, []);

  const setColorScheme = useCallback((scheme: ColorScheme) => {
    setConfigState(prev => ({
      ...prev,
      theme: { ...prev.theme, colorScheme: scheme },
    }));
  }, []);

  const toggleSidebar = useCallback(() => {
    setConfigState(prev => ({
      ...prev,
      sidebar: {
        ...prev.sidebar,
        collapsed: !prev.sidebar.collapsed,
      },
    }));
  }, []);

  const toggleSidebarMini = useCallback(() => {
    setConfigState(prev => ({
      ...prev,
      sidebar: {
        ...prev.sidebar,
        mini: !prev.sidebar.mini,
      },
    }));
  }, []);

  const toggleFooter = useCallback(() => {
    setConfigState(prev => ({
      ...prev,
      footer: {
        ...prev.footer,
        enabled: !prev.footer.enabled,
      },
    }));
  }, []);

  const updateConfig = useCallback((updates: Partial<LayoutConfig>) => {
    setConfigState(prev => {
      const newConfig = { ...prev };
      Object.keys(updates).forEach(key => {
        const value = updates[key as keyof LayoutConfig];
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          newConfig[key as keyof LayoutConfig] = {
            ...(newConfig[key as keyof LayoutConfig] as any),
            ...value,
          } as any;
        } else {
          (newConfig as any)[key] = value;
        }
      });
      return newConfig;
    });
  }, []);

  const value: LayoutContextType = {
    config,
    setConfig,
    setVariant,
    setTheme,
    setColorScheme,
    toggleSidebar,
    toggleSidebarMini,
    toggleFooter,
    updateConfig,
  };

  return (
    <LayoutContext.Provider value={value}>
      {children}
    </LayoutContext.Provider>
  );
};
