# Layout System - Quick Start Guide

## ✅ Completed Features

A comprehensive, flexible layout system has been created for your SaaS admin dashboard with:

### 🎨 10 Layout Variants
1. **Classic** - Traditional sidebar + header layout
2. **Minimal** - Header only, no sidebar
3. **Horizontal** - Horizontal navigation bar
4. **Compact** - Mini sidebar layout
5. **Glass** - Glassmorphism style with backdrop blur
6. **Card** - Card-based with floating panels
7. **Split** - Two-column resizable split panel
8. **Centered** - Centered content layout
9. **Dashboard Pro** - Analytics-heavy with toolbar
10. **Workspace** - Multi-section tabs layout

### 🎯 Core Features
- ✅ Collapsible & Mini Sidebar
- ✅ Sticky Header & Footer
- ✅ User Menu & Notifications
- ✅ Dark/Light/System Theme Support
- ✅ Framer Motion Animations
- ✅ Responsive Design
- ✅ Fully Customizable via Config
- ✅ TypeScript Support
- ✅ Next.js Ready

## 📁 File Structure

```
Full Saas Starter/
├── layouts/                    # Layout components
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
├── components/layout/         # Reusable layout components
│   ├── AppSidebar.tsx
│   ├── AppHeader.tsx
│   ├── AppFooter.tsx
│   ├── ThemeSwitcher.tsx
│   ├── LayoutRenderer.tsx
│   └── index.ts
├── context/
│   └── LayoutProvider.tsx     # Layout context provider
├── config/
│   └── layout.config.ts       # Configuration types & defaults
└── app/
    └── layout-demo/
        └── page.tsx           # Interactive demo playground
```

## 🚀 Quick Start

### 1. Wrap Your App

```tsx
// app/layout.tsx or app/page.tsx
import { LayoutProvider } from '@/context/LayoutProvider';
import { LayoutRenderer } from '@/components/layout';

export default function Page() {
  return (
    <LayoutProvider>
      <LayoutRenderer
        sidebarItems={sidebarItems}
        headerTitle="My Dashboard"
      >
        <YourContent />
      </LayoutRenderer>
    </LayoutProvider>
  );
}
```

### 2. Use Individual Layout

```tsx
import { ClassicLayout } from '@/layouts';

<ClassicLayout
  sidebarItems={items}
  headerTitle="Dashboard"
>
  <YourContent />
</ClassicLayout>
```

### 3. Customize Layout

```tsx
import { useLayout } from '@/context/LayoutProvider';

function MyComponent() {
  const { setVariant, setTheme, toggleSidebar } = useLayout();

  return (
    <>
      <button onClick={() => setVariant('minimal')}>Minimal</button>
      <button onClick={() => setTheme('dark')}>Dark</button>
      <button onClick={toggleSidebar}>Toggle Sidebar</button>
    </>
  );
}
```

## 🎮 Demo

Visit `/layout-demo` to see all 10 layout variants with interactive controls:
- Switch between layouts
- Toggle sidebar/footer
- Change themes
- Adjust settings dynamically

## 📚 Documentation

See `docs/LAYOUT_SYSTEM.md` for complete documentation including:
- All layout variants with examples
- API reference
- Configuration options
- Best practices
- Customization guide

## 🔧 Configuration

The layout system stores configuration in localStorage and can be configured via:

```tsx
// Initial config
<LayoutProvider initialConfig={{ variant: 'glass', theme: { mode: 'dark' } }}>
  ...
</LayoutProvider>

// Runtime updates
const { updateConfig } = useLayout();
updateConfig({ sidebar: { enabled: false } });
```

## 🎨 Theme Support

Three theme modes supported:
- `light` - Light theme
- `dark` - Dark theme  
- `system` - Follows system preference

Use `ThemeSwitcher` component:
```tsx
import { ThemeSwitcher } from '@/components/layout';

<ThemeSwitcher variant="button" size="md" />
```

## 📦 Components

### LayoutRenderer
Dynamically renders the selected layout variant:
```tsx
<LayoutRenderer sidebarItems={items} headerTitle="App">
  <Content />
</LayoutRenderer>
```

### AppSidebar
Reusable sidebar with nested items support:
```tsx
<AppSidebar
  items={sidebarItems}
  brand={{ name: 'App', logo: '🚀' }}
  variant="default" // 'default' | 'mini' | 'floating'
/>
```

### AppHeader
Header with user menu and notifications:
```tsx
<AppHeader
  title="Dashboard"
  actions={<CustomActions />}
  showSidebarToggle={true}
/>
```

### AppFooter
Optional footer component:
```tsx
<AppFooter
  copyright="© 2024 All rights reserved"
  links={footerLinks}
/>
```

## ✨ Features

### Sidebar Options
- ✅ Collapsible (toggle on/off)
- ✅ Mini mode (64px width)
- ✅ Left/Right position
- ✅ Nested items support
- ✅ Badges & icons
- ✅ Smooth animations

### Header Options
- ✅ Sticky header
- ✅ User menu dropdown
- ✅ Notifications bell
- ✅ Custom actions
- ✅ Sidebar toggle button

### Footer Options
- ✅ Toggleable
- ✅ Sticky footer
- ✅ Links & copyright
- ✅ Customizable

### Theme Options
- ✅ Light/Dark/System modes
- ✅ Custom color palettes
- ✅ Persistent storage
- ✅ Smooth transitions

## 🎯 Use Cases

- **Classic Layout**: Standard admin dashboards
- **Minimal Layout**: Content-focused pages
- **Horizontal Layout**: Marketing sites
- **Compact Layout**: Space-efficient dashboards
- **Glass Layout**: Modern, premium look
- **Card Layout**: Floating panel designs
- **Split Layout**: Comparison views
- **Centered Layout**: Forms & modals
- **Dashboard Pro**: Analytics dashboards
- **Workspace Layout**: Multi-section apps

## 🔄 Migration

If you have an existing layout, migration is simple:

1. Wrap with `LayoutProvider`
2. Replace your layout with `LayoutRenderer` or specific layout component
3. Move sidebar items to `sidebarItems` prop
4. Customize via `useLayout` hook

## 🐛 Troubleshooting

**Layout not rendering?**
- Ensure `LayoutProvider` wraps your app
- Check that variant name matches config

**Theme not switching?**
- Verify dark mode is enabled in Tailwind config
- Check that `LayoutProvider` is at root level

**Sidebar not collapsing?**
- Ensure sidebar is enabled in config
- Check `toggleSidebar` is called correctly

## 📝 Notes

- Configuration is persisted to localStorage
- All layouts are responsive and mobile-friendly
- Framer Motion provides smooth animations
- TypeScript ensures type safety
- Follows React best practices

## 🎉 Ready to Use!

Your layout system is production-ready and fully documented. Start by visiting `/layout-demo` to explore all variants!

