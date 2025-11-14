/**
 * Layout Configuration
 * 
 * Central configuration for layout system
 */

export type LayoutVariant =
  | 'classic'
  | 'minimal'
  | 'horizontal'
  | 'compact'
  | 'split'
  | 'centered'
  | 'dashboard'
  | 'dashboard-pro'
  | 'workspace'
  | 'kanban'
  | 'table'
  | 'three-column'
  | 'command-palette'
  | 'document'
  | 'chat'
  | 'calendar'
  | 'ai'
  | 'admin-panel'
  | 'crm'
  | 'analytics-dashboard'
  | 'file-manager'
  | 'saas-landing'
  | 'company-portfolio'
  | 'settings-center'
  | 'data-grid';

export type ThemeMode = 'light' | 'dark' | 'system';

export type ColorScheme = 
  | 'blue'
  | 'purple'
  | 'green'
  | 'red'
  | 'orange'
  | 'pink'
  | 'indigo'
  | 'teal'
  | 'cyan'
  | 'amber';

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  border: string;
}

export interface LayoutConfig {
  variant: LayoutVariant;
  sidebar: {
    enabled: boolean;
    collapsed: boolean;
    mini: boolean;
    position: 'left' | 'right';
  };
  header: {
    enabled: boolean;
    sticky: boolean;
    showUserMenu: boolean;
    showNotifications: boolean;
    profilePosition?: 'header' | 'sidebar';
    notificationPosition?: 'header' | 'sidebar';
  };
  footer: {
    enabled: boolean;
    sticky: boolean;
  };
  theme: {
    mode: ThemeMode;
    colors?: Partial<ThemeColors>;
    colorScheme?: ColorScheme;
  };
  content: {
    padding: 'none' | 'sm' | 'md' | 'lg';
    maxWidth?: string;
  };
}

export type PartialLayoutConfig = Partial<LayoutConfig> & {
  variant: LayoutVariant;
};

export const defaultLayoutConfig: LayoutConfig = {
  variant: 'classic',
  sidebar: {
    enabled: true,
    collapsed: false,
    mini: false,
    position: 'left',
  },
  header: {
    enabled: true,
    sticky: true,
    showUserMenu: true,
    showNotifications: true,
    profilePosition: 'header',
    notificationPosition: 'header',
  },
  footer: {
    enabled: false,
    sticky: false,
  },
  theme: {
    mode: 'light',
    colorScheme: 'blue',
  },
  content: {
    padding: 'md',
  },
};

export const layoutVariants: Record<LayoutVariant, PartialLayoutConfig> = {
  classic: {
    variant: 'classic',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  minimal: {
    variant: 'minimal',
    sidebar: { enabled: false, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  horizontal: {
    variant: 'horizontal',
    sidebar: { enabled: false, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  compact: {
    variant: 'compact',
    sidebar: { enabled: true, collapsed: false, mini: true, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  split: {
    variant: 'split',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
    content: { padding: 'none' },
  },
  centered: {
    variant: 'centered',
    sidebar: { enabled: false, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: false, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  dashboard: {
    variant: 'dashboard',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  'dashboard-pro': {
    variant: 'dashboard-pro',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: true, sticky: false },
  },
  workspace: {
    variant: 'workspace',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  kanban: {
    variant: 'kanban',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  table: {
    variant: 'table',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  'three-column': {
    variant: 'three-column',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
    content: { padding: 'none' },
  },
  'command-palette': {
    variant: 'command-palette',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  document: {
    variant: 'document',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  chat: {
    variant: 'chat',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  calendar: {
    variant: 'calendar',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  ai: {
    variant: 'ai',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  'admin-panel': {
    variant: 'admin-panel',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  'crm': {
    variant: 'crm',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  'analytics-dashboard': {
    variant: 'analytics-dashboard',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  'file-manager': {
    variant: 'file-manager',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  'saas-landing': {
    variant: 'saas-landing',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: false, showNotifications: false, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: true, sticky: false },
  },
  'company-portfolio': {
    variant: 'company-portfolio',
    sidebar: { enabled: false, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: false, showNotifications: false, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: true, sticky: false },
  },
  'settings-center': {
    variant: 'settings-center',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
  'data-grid': {
    variant: 'data-grid',
    sidebar: { enabled: true, collapsed: false, mini: false, position: 'left' },
    header: { enabled: true, sticky: true, showUserMenu: true, showNotifications: true, profilePosition: 'header', notificationPosition: 'header' },
    footer: { enabled: false, sticky: false },
  },
};
