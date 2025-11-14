# Layout System Documentation

## Overview

The Layout System provides a flexible, modular layout solution for SaaS admin dashboards with multiple variants, theme switching, and full customization capabilities.

## Features

- ✅ 10 Different Layout Variants
- ✅ Collapsible and Mini Sidebar
- ✅ Sticky Header and Footer
- ✅ Dark/Light/System Theme Support
- ✅ Responsive Design
- ✅ Framer Motion Animations
- ✅ Fully Customizable Configuration
- ✅ TypeScript Support
- ✅ Next.js Ready

## Installation

All dependencies are already included in the project. The layout system uses:
- React & Next.js
- TailwindCSS
- shadcn/ui components
- Framer Motion

## Quick Start

### 1. Wrap your app with LayoutProvider

```tsx
import { LayoutProvider } from '@/context/LayoutProvider';

export default function RootLayout({ children }) {
  return (
    <LayoutProvider>
      {children}
    </LayoutProvider>
  );
}
```

### 2. Use LayoutRenderer

```tsx
import { LayoutRenderer } from '@/components/layout';

export default function DashboardPage() {
  return (
    <LayoutRenderer
      sidebarItems={sidebarItems}
      headerTitle="Dashboard"
    >
      <YourContent />
    </LayoutRenderer>
  );
}
```

## Layout Variants

### 1. Classic Layout
Traditional sidebar + header layout with optional footer.

```tsx
import { ClassicLayout } from '@/layouts';

<ClassicLayout sidebarItems={items} headerTitle="Dashboard">
  <YourContent />
</ClassicLayout>
```

### 2. Minimal Layout
Header only, no sidebar - perfect for content-focused pages.

```tsx
import { MinimalLayout } from '@/layouts';

<MinimalLayout headerTitle="Minimal">
  <YourContent />
</MinimalLayout>
```

### 3. Horizontal Layout
Horizontal navigation bar with no sidebar.

```tsx
import { HorizontalLayout } from '@/layouts';

<HorizontalLayout 
  navItems={navItems}
  headerTitle="Navigation"
>
  <YourContent />
</HorizontalLayout>
```

### 4. Compact Layout
Mini sidebar layout for space-efficient dashboards.

```tsx
import { CompactLayout } from '@/layouts';

<CompactLayout sidebarItems={items} headerTitle="Compact">
  <YourContent />
</CompactLayout>
```

### 5. Glass Layout
Glassmorphism style layout with backdrop blur effects.

```tsx
import { GlassLayout } from '@/layouts';

<GlassLayout sidebarItems={items} headerTitle="Glass">
  <YourContent />
</GlassLayout>
```

### 6. Card Layout
Card-based layout with floating panels.

```tsx
import { CardLayout } from '@/layouts';

<CardLayout sidebarItems={items} headerTitle="Cards">
  <YourContent />
</CardLayout>
```

### 7. Split Layout
Two-column split panel layout with resizable divider.

```tsx
import { SplitLayout } from '@/layouts';

<SplitLayout
  leftPanel={<LeftContent />}
  rightPanel={<RightContent />}
  headerTitle="Split View"
/>
```

### 8. Centered Layout
Centered content layout for forms and modals.

```tsx
import { CenteredLayout } from '@/layouts';

<CenteredLayout headerTitle="Centered" maxWidth="4xl">
  <YourContent />
</CenteredLayout>
```

### 9. Dashboard Pro Layout
Analytics-heavy dashboard layout with additional toolbar.

```tsx
import { DashboardProLayout } from '@/layouts';

<DashboardProLayout sidebarItems={items} headerTitle="Analytics">
  <YourContent />
</DashboardProLayout>
```

### 10. Workspace Layout
Multi-section tabs layout for workspace applications.

```tsx
import { WorkspaceLayout } from '@/layouts';

<WorkspaceLayout
  tabs={workspaceTabs}
  sidebarItems={items}
  headerTitle="Workspace"
/>
```

## Configuration

### Using Layout Config

```tsx
import { useLayout } from '@/context/LayoutProvider';

function MyComponent() {
  const { config, setVariant, setTheme, toggleSidebar } = useLayout();

  // Change layout variant
  setVariant('minimal');

  // Change theme
  setTheme('dark');

  // Toggle sidebar
  toggleSidebar();
}
```

### Default Configuration

```tsx
{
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
  },
  footer: {
    enabled: false,
    sticky: false,
  },
  theme: {
    mode: 'light',
  },
  content: {
    padding: 'md',
  },
}
```

## Components

### AppSidebar

Reusable sidebar component with support for nested items and badges.

```tsx
import { AppSidebar } from '@/components/layout';

<AppSidebar
  items={sidebarItems}
  brand={{ name: 'App', logo: '🚀' }}
  variant="default" // 'default' | 'mini' | 'floating'
/>
```

### AppHeader

Header component with user menu and notifications.

```tsx
import { AppHeader } from '@/components/layout';

<AppHeader
  title="Dashboard"
  actions={<CustomActions />}
  showSidebarToggle={true}
/>
```

### AppFooter

Optional footer component.

```tsx
import { AppFooter } from '@/components/layout';

<AppFooter
  copyright="© 2024 All rights reserved"
  links={footerLinks}
/>
```

### ThemeSwitcher

Theme switching component with multiple variants.

```tsx
import { ThemeSwitcher } from '@/components/layout';

<ThemeSwitcher
  variant="button" // 'button' | 'select' | 'toggle'
  size="md" // 'sm' | 'md' | 'lg'
/>
```

## Theme Support

### Light/Dark/System Themes

The layout system supports three theme modes:
- `light` - Light theme
- `dark` - Dark theme
- `system` - Follows system preference

### Custom Theme Colors

You can customize theme colors in the layout config:

```tsx
updateConfig({
  theme: {
    mode: 'light',
    colors: {
      primary: '#0066CC',
      secondary: '#6B7280',
      // ... more colors
    },
  },
});
```

## API Reference

### LayoutProvider Context

```tsx
interface LayoutContextType {
  config: LayoutConfig;
  setConfig: (config: Partial<LayoutConfig>) => void;
  setVariant: (variant: LayoutVariant) => void;
  setTheme: (mode: ThemeMode) => void;
  toggleSidebar: () => void;
  toggleSidebarMini: () => void;
  toggleFooter: () => void;
  updateConfig: (updates: Partial<LayoutConfig>) => void;
}
```

### LayoutConfig Interface

```tsx
interface LayoutConfig {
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
  };
  footer: {
    enabled: boolean;
    sticky: boolean;
  };
  theme: {
    mode: ThemeMode;
    colors?: Partial<ThemeColors>;
  };
  content: {
    padding: 'none' | 'sm' | 'md' | 'lg';
    maxWidth?: string;
  };
}
```

## Demo

Visit `/layout-demo` to see all layout variants in action with an interactive playground.

## File Structure

```
Full Saas Starter/
├── layouts/              # Layout components
│   ├── ClassicLayout.tsx
│   ├── MinimalLayout.tsx
│   ├── HorizontalLayout.tsx
│   ├── CompactLayout.tsx
│   ├── GlassLayout.tsx
│   ├── CardLayout.tsx
│   ├── SplitLayout.tsx
│   ├── CenteredLayout.tsx
│   ├── DashboardProLayout.tsx
│   ├── WorkspaceLayout.tsx
│   └── index.ts
├── components/layout/    # Layout components
│   ├── AppSidebar.tsx
│   ├── AppHeader.tsx
│   ├── AppFooter.tsx
│   ├── ThemeSwitcher.tsx
│   ├── LayoutRenderer.tsx
│   └── index.ts
├── context/              # Context providers
│   └── LayoutProvider.tsx
├── config/               # Configuration
│   └── layout.config.ts
└── app/                  # Demo pages
    └── layout-demo/
        └── page.tsx
```

## Best Practices

1. **Always wrap with LayoutProvider** at the root level
2. **Use LayoutRenderer** for automatic variant rendering
3. **Customize via config** rather than modifying components directly
4. **Use semantic tokens** for colors to support theming
5. **Test responsive behavior** on different screen sizes
6. **Leverage animations** but keep them subtle

## Examples

### Basic Usage

```tsx
import { LayoutProvider, LayoutRenderer } from '@/components/layout';

export default function Page() {
  return (
    <LayoutProvider>
      <LayoutRenderer
        sidebarItems={[
          { id: '1', label: 'Home', icon: <Home />, href: '/' },
        ]}
        headerTitle="My App"
      >
        <div>Content</div>
      </LayoutRenderer>
    </LayoutProvider>
  );
}
```

### Custom Configuration

```tsx
import { LayoutProvider } from '@/context/LayoutProvider';
import { ClassicLayout } from '@/layouts';

export default function Page() {
  return (
    <LayoutProvider
      initialConfig={{
        variant: 'classic',
        sidebar: { enabled: true, collapsed: false },
        theme: { mode: 'dark' },
      }}
    >
      <ClassicLayout sidebarItems={items} headerTitle="Custom">
        <div>Content</div>
      </ClassicLayout>
    </LayoutProvider>
  );
}
```

### Dynamic Layout Switching

```tsx
import { useLayout } from '@/context/LayoutProvider';

function Settings() {
  const { setVariant } = useLayout();

  return (
    <button onClick={() => setVariant('minimal')}>
      Switch to Minimal Layout
    </button>
  );
}
```

## Support

For issues or questions, please refer to the project documentation or create an issue.

