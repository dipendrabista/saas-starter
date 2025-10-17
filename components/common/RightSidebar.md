# 📘 RightSidebar Component Documentation

## Overview

A **generic, reusable Right Sidebar component** with full-screen mode toggle, smooth animations, and backdrop. Can be used throughout the application for any detail view, settings panel, or form.

---

## ✨ Features

- ✅ **Full-Screen Mode Toggle** - Expand sidebar to full screen
- ✅ **Smooth Animations** - Slide-in from right with fade-in backdrop
- ✅ **ESC Key Support** - Close with ESC key
- ✅ **Click Outside to Close** - Backdrop click closes sidebar
- ✅ **Responsive Widths** - 5 predefined width options
- ✅ **Sticky Header & Footer** - Always visible while scrolling
- ✅ **Custom Icon & Title** - Flexible header content
- ✅ **Theme-Aware** - Adapts to light/dark mode
- ✅ **TypeScript Support** - Fully typed props

---

## 📦 Installation

Already included in `components/common/RightSidebar.tsx`

---

## 🎯 Basic Usage

```tsx
import RightSidebar from '@/components/common/RightSidebar';
import { useState } from 'react';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>
        Open Sidebar
      </button>

      <RightSidebar
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="My Sidebar"
        subtitle="Some description"
      >
        <div>Your content here</div>
      </RightSidebar>
    </>
  );
}
```

---

## 🔧 Props

### Required Props

| Prop | Type | Description |
|------|------|-------------|
| `isOpen` | `boolean` | Controls sidebar visibility |
| `onClose` | `() => void` | Callback when sidebar should close |
| `children` | `React.ReactNode` | Main content of sidebar |

### Optional Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `React.ReactNode` | `undefined` | Sidebar title (header) |
| `subtitle` | `React.ReactNode` | `undefined` | Subtitle text (header) |
| `icon` | `React.ReactNode` | `undefined` | Icon/badge before title |
| `footer` | `React.ReactNode` | `undefined` | Footer content (actions) |
| `width` | `'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | `'lg'` | Sidebar width |
| `defaultFullScreen` | `boolean` | `false` | Start in full-screen mode |
| `showFullScreenToggle` | `boolean` | `true` | Show full-screen toggle button |

---

## 📐 Width Options

```tsx
{
  sm:   'w-full md:w-[400px]',           // Small (mobile: full, desktop: 400px)
  md:   'w-full md:w-[500px]',           // Medium (mobile: full, desktop: 500px)
  lg:   'w-full md:w-[600px] lg:w-[800px]', // Large (mobile: full, tablet: 600px, desktop: 800px)
  xl:   'w-full md:w-[700px] lg:w-[900px] xl:w-[1000px]', // Extra Large
  full: 'w-full'                         // Always full width
}
```

---

## 💡 Usage Examples

### 1. Simple Sidebar

```tsx
<RightSidebar
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="User Details"
>
  <p>Name: John Doe</p>
  <p>Email: john@example.com</p>
</RightSidebar>
```

### 2. With Icon & Subtitle

```tsx
<RightSidebar
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  icon={<Shield className="h-6 w-6 text-primary" />}
  title="Audit Log Details"
  subtitle="October 16, 2025, 10:30 AM"
>
  <div>Audit content...</div>
</RightSidebar>
```

### 3. With Footer Actions

```tsx
<RightSidebar
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Edit User"
  footer={
    <div className="flex gap-3 justify-end">
      <Button variant="outline" onClick={() => setIsOpen(false)}>
        Cancel
      </Button>
      <Button onClick={handleSave}>
        Save Changes
      </Button>
    </div>
  }
>
  <form>
    {/* Form fields */}
  </form>
</RightSidebar>
```

### 4. Full-Screen by Default

```tsx
<RightSidebar
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Report Viewer"
  defaultFullScreen={true}
  width="xl"
>
  <div>Large report content...</div>
</RightSidebar>
```

### 5. Hide Full-Screen Toggle

```tsx
<RightSidebar
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Simple Panel"
  showFullScreenToggle={false}
  width="sm"
>
  <div>Content...</div>
</RightSidebar>
```

### 6. Custom Severity Badge (Audit Example)

```tsx
<RightSidebar
  isOpen={showDetails}
  onClose={closeDetails}
  width="lg"
  showFullScreenToggle={true}
  icon={
    <div className="p-2 rounded-full bg-red-100">
      <AlertTriangle className="h-5 w-5 text-red-600" />
    </div>
  }
  title={log.action}
  subtitle={new Date(log.timestamp).toLocaleString()}
  footer={
    <div className="flex justify-end gap-3">
      <Button variant="outline" onClick={closeDetails}>
        Close
      </Button>
      <Button onClick={handleExport}>
        Export
      </Button>
    </div>
  }
>
  <div className="space-y-6">
    {/* Detailed log information */}
  </div>
</RightSidebar>
```

---

## 🎨 Styling & Customization

### Header Customization

The header is **sticky** and always visible:

```tsx
title="Custom Title"          // Main title (truncates if too long)
subtitle="Custom Subtitle"    // Smaller text below title
icon={<YourIcon />}           // Any React element (icon, badge, avatar)
```

### Footer Customization

The footer is **sticky** at bottom:

```tsx
footer={
  <div className="flex gap-2">
    <Button variant="outline">Cancel</Button>
    <Button>Save</Button>
    <Button variant="destructive">Delete</Button>
  </div>
}
```

### Content Styling

Content area scrolls independently:

```tsx
<RightSidebar ...>
  <div className="space-y-6">
    <section className="bg-muted/30 p-4 rounded-lg">
      Section 1
    </section>
    <section className="bg-muted/30 p-4 rounded-lg">
      Section 2
    </section>
  </div>
</RightSidebar>
```

---

## 🪝 useRightSidebar Hook

Optional hook for easier state management with ESC key support:

```tsx
import RightSidebar, { useRightSidebar } from '@/components/common/RightSidebar';

function MyComponent() {
  const { isOpen, open, close, toggle } = useRightSidebar();

  return (
    <>
      <button onClick={open}>Open</button>
      <button onClick={toggle}>Toggle</button>

      <RightSidebar isOpen={isOpen} onClose={close} title="My Sidebar">
        Content
      </RightSidebar>
    </>
  );
}
```

**Hook Returns:**
- `isOpen: boolean` - Current state
- `open: () => void` - Open sidebar
- `close: () => void` - Close sidebar
- `toggle: () => void` - Toggle open/close

---

## ⌨️ Keyboard Support

### ESC Key
Press `ESC` to close the sidebar (built into `useRightSidebar` hook)

### Manual Implementation
```tsx
useEffect(() => {
  const handleEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isOpen) {
      onClose();
    }
  };
  window.addEventListener('keydown', handleEsc);
  return () => window.removeEventListener('keydown', handleEsc);
}, [isOpen, onClose]);
```

---

## 🎬 Animations

### Slide-In Animation
Sidebar slides in from the right:
```css
.animate-slide-in-right {
  animation: slide-in-right 0.3s ease-out;
}
```

### Backdrop Fade-In
Backdrop fades in smoothly:
```css
.animate-fade-in {
  animation: fade-in 0.2s ease-out;
}
```

### Full-Screen Transition
Smooth width transition when toggling full-screen:
```css
transition-all duration-300
```

---

## 🌍 Real-World Use Cases

### 1. Audit Log Details (Current Implementation)
```tsx
<RightSidebar
  isOpen={showDetailsModal}
  onClose={closeDetailsModal}
  width="lg"
  showFullScreenToggle={true}
  icon={<SeverityBadge />}
  title={log.action}
  subtitle={timestamp}
  footer={<CloseButton />}
>
  <AuditLogDetails log={log} />
</RightSidebar>
```

### 2. User Profile Editor
```tsx
<RightSidebar
  isOpen={isEditingUser}
  onClose={cancelEdit}
  title="Edit User Profile"
  subtitle={user.email}
  width="md"
  footer={<SaveCancelButtons />}
>
  <UserProfileForm user={user} />
</RightSidebar>
```

### 3. RBAC Permission Manager
```tsx
<RightSidebar
  isOpen={managingPermissions}
  onClose={closePer missionManager}
  title={`Permissions for ${role.name}`}
  width="xl"
  defaultFullScreen={true}
  footer={<SaveButton />}
>
  <PermissionCheckboxGrid permissions={permissions} />
</RightSidebar>
```

### 4. Invoice Viewer
```tsx
<RightSidebar
  isOpen={viewingInvoice}
  onClose={closeInvoice}
  title={`Invoice #${invoice.number}`}
  subtitle={`Total: ${invoice.total}`}
  width="lg"
  footer={<PrintDownloadButtons />}
>
  <InvoiceDetails invoice={invoice} />
</RightSidebar>
```

### 5. Settings Panel
```tsx
<RightSidebar
  isOpen={showSettings}
  onClose={closeSettings}
  title="Settings"
  icon={<Settings className="h-6 w-6" />}
  width="md"
  showFullScreenToggle={false}
>
  <SettingsForm />
</RightSidebar>
```

---

## 🔧 Advanced Patterns

### Multiple Sidebars
```tsx
function MyComponent() {
  const [sidebar1, setSidebar1] = useState(false);
  const [sidebar2, setSidebar2] = useState(false);

  return (
    <>
      <RightSidebar isOpen={sidebar1} onClose={() => setSidebar1(false)}>
        Sidebar 1
      </RightSidebar>

      <RightSidebar isOpen={sidebar2} onClose={() => setSidebar2(false)}>
        Sidebar 2
      </RightSidebar>
    </>
  );
}
```

### Nested Content with Tabs
```tsx
<RightSidebar isOpen={isOpen} onClose={onClose} title="User Details">
  <Tabs defaultValue="profile">
    <TabsList>
      <TabsTrigger value="profile">Profile</TabsTrigger>
      <TabsTrigger value="activity">Activity</TabsTrigger>
      <TabsTrigger value="permissions">Permissions</TabsTrigger>
    </TabsList>
    <TabsContent value="profile"><ProfileView /></TabsContent>
    <TabsContent value="activity"><ActivityLog /></TabsContent>
    <TabsContent value="permissions"><PermissionsView /></TabsContent>
  </Tabs>
</RightSidebar>
```

### Loading State
```tsx
<RightSidebar isOpen={isOpen} onClose={onClose} title="Loading...">
  {isLoading ? (
    <div className="flex items-center justify-center py-12">
      <Spinner />
    </div>
  ) : (
    <DataDisplay data={data} />
  )}
</RightSidebar>
```

---

## 🎯 Best Practices

### 1. **Always Provide onClose**
```tsx
// ✅ Good
<RightSidebar isOpen={isOpen} onClose={() => setIsOpen(false)} />

// ❌ Bad
<RightSidebar isOpen={isOpen} onClose={() => {}} />
```

### 2. **Use Appropriate Width**
```tsx
// ✅ Good - Details view
<RightSidebar width="lg" />

// ✅ Good - Form
<RightSidebar width="md" />

// ❌ Too wide for simple content
<RightSidebar width="full" />
```

### 3. **Add Footer for Actions**
```tsx
// ✅ Good - Clear actions
footer={
  <div className="flex gap-3 justify-end">
    <Button variant="outline" onClick={onClose}>Cancel</Button>
    <Button onClick={onSave}>Save</Button>
  </div>
}
```

### 4. **Use Semantic Titles**
```tsx
// ✅ Good
title="Edit User: John Doe"

// ❌ Not descriptive
title="Details"
```

---

## 📊 Component Structure

```
<RightSidebar>
  ├── Backdrop (click to close)
  └── Sidebar Panel
      ├── Sticky Header
      │   ├── Icon (optional)
      │   ├── Title & Subtitle
      │   └── Actions (Full-Screen, Close)
      ├── Scrollable Content
      │   └── {children}
      └── Sticky Footer (optional)
          └── {footer}
```

---

## 🎉 Summary

✅ **Reusable** - Use anywhere in the app  
✅ **Flexible** - Multiple width options  
✅ **Full-Screen** - Toggle with button  
✅ **Accessible** - ESC key, click outside  
✅ **Animated** - Smooth transitions  
✅ **Responsive** - Mobile-friendly  
✅ **Customizable** - Icon, title, subtitle, footer  
✅ **TypeScript** - Fully typed  

---

**🎊 Generic RightSidebar component complete - Full-screen mode, animations, reusable across the entire application!**

