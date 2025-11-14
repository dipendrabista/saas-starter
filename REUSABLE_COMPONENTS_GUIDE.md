# 🚀 Reusable UI Components Library

## 📦 Complete Package Structure

```
reusable-ui-components/
├── components/
│   ├── core/
│   │   ├── GenericButton.tsx
│   │   ├── GenericCard.tsx
│   │   ├── GenericInput.tsx
│   │   ├── GenericModal.tsx
│   │   └── index.ts
│   ├── forms/
│   │   ├── GenericTextarea.tsx
│   │   ├── GenericSelect.tsx
│   │   ├── GenericCheckbox.tsx
│   │   ├── GenericRadio.tsx
│   │   ├── GenericSwitch.tsx
│   │   ├── GenericDatePicker.tsx
│   │   ├── GenericTimePicker.tsx
│   │   ├── GenericColorPicker.tsx
│   │   ├── GenericPasswordInput.tsx
│   │   ├── GenericSearchInput.tsx
│   │   ├── GenericFileUpload.tsx
│   │   ├── GenericMultiSelect.tsx
│   │   ├── GenericSlider.tsx
│   │   ├── GenericRating.tsx
│   │   ├── GenericToggle.tsx
│   │   └── index.ts
│   ├── data/
│   │   ├── GenericDataTable.tsx
│   │   ├── GenericChart.tsx
│   │   ├── GenericPagination.tsx
│   │   ├── GenericTimeline.tsx
│   │   ├── GenericCalendar.tsx
│   │   └── index.ts
│   ├── interactive/
│   │   ├── GenericDropdown.tsx
│   │   ├── GenericPopover.tsx
│   │   ├── GenericSheet.tsx
│   │   ├── GenericDrawer.tsx
│   │   ├── GenericCommand.tsx
│   │   ├── GenericAccordion.tsx
│   │   ├── GenericMenu.tsx
│   │   ├── GenericStepper.tsx
│   │   ├── GenericCounter.tsx
│   │   ├── GenericRange.tsx
│   │   ├── GenericKnob.tsx
│   │   ├── GenericJoystick.tsx
│   │   ├── GenericSegmentedControl.tsx
│   │   ├── GenericToggleGroup.tsx
│   │   ├── GenericCarousel.tsx
│   │   ├── GenericKanban.tsx
│   │   ├── GenericWizard.tsx
│   │   └── index.ts
│   ├── feedback/
│   │   ├── GenericAlert.tsx
│   │   ├── GenericToast.tsx
│   │   ├── GenericSnackbar.tsx
│   │   ├── GenericBanner.tsx
│   │   ├── GenericCallout.tsx
│   │   ├── GenericStatusIndicator.tsx
│   │   ├── GenericLoadingSpinner.tsx
│   │   ├── GenericProgressRing.tsx
│   │   ├── GenericEmptyState.tsx
│   │   ├── GenericBadge.tsx
│   │   ├── GenericLoading.tsx
│   │   ├── GenericProgress.tsx
│   │   ├── GenericTooltip.tsx
│   │   └── index.ts
│   ├── layout/
│   │   ├── GenericContainer.tsx
│   │   ├── GenericHeader.tsx
│   │   ├── GenericFooter.tsx
│   │   ├── GenericNavbar.tsx
│   │   ├── GenericLayout.tsx
│   │   ├── GenericSplitPane.tsx
│   │   ├── GenericStack.tsx
│   │   ├── GenericFlex.tsx
│   │   └── index.ts
│   ├── navigation/
│   │   ├── GenericTabs.tsx
│   │   ├── GenericBreadcrumb.tsx
│   │   └── index.ts
│   ├── guidance/
│   │   ├── GenericTour.tsx
│   │   ├── GenericOnboarding.tsx
│   │   ├── GenericWalkthrough.tsx
│   │   ├── GenericTutorial.tsx
│   │   ├── GenericHelp.tsx
│   │   ├── GenericFAQ.tsx
│   │   ├── GenericSupport.tsx
│   │   └── index.ts
│   └── index.ts
├── hooks/
│   ├── useTheme.ts
│   ├── useLocalStorage.ts
│   ├── useDebounce.ts
│   ├── useClickOutside.ts
│   └── index.ts
├── utils/
│   ├── cn.ts
│   ├── formatDate.ts
│   ├── formatCurrency.ts
│   ├── generateId.ts
│   └── index.ts
├── types/
│   ├── common.ts
│   ├── components.ts
│   └── index.ts
├── styles/
│   ├── globals.css
│   ├── themes.css
│   └── components.css
├── package.json
├── README.md
├── CHANGELOG.md
└── LICENSE
```

## 🚀 Quick Start Guide

### 1. Copy Components to New Project

```bash
# Copy the entire components directory
cp -r reusable-ui-components/components ./src/components/ui

# Copy hooks
cp -r reusable-ui-components/hooks ./src/hooks

# Copy utils
cp -r reusable-ui-components/utils ./src/utils

# Copy types
cp -r reusable-ui-components/types ./src/types

# Copy styles
cp -r reusable-ui-components/styles ./src/styles
```

### 2. Install Dependencies

```json
{
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "next": "^14.0.0",
    "tailwindcss": "^3.0.0",
    "lucide-react": "^0.263.0",
    "clsx": "^2.0.0",
    "class-variance-authority": "^0.7.0"
  }
}
```

### 3. Setup Tailwind Config

```javascript
// tailwind.config.js
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        // ... other theme colors
      },
    },
  },
  plugins: [],
}
```

### 4. Import and Use

```typescript
// Import any component
import { GenericButton, GenericCard, GenericInput } from '@/components/ui';

// Use in your app
export default function MyApp() {
  return (
    <GenericCard>
      <GenericInput placeholder="Enter your name" />
      <GenericButton variant="primary">Submit</GenericButton>
    </GenericCard>
  );
}
```

## 📋 Component Categories

### Core Components (12)
- GenericButton
- GenericCard
- GenericInput
- GenericModal
- GenericBadge
- GenericLoading
- GenericTabs
- GenericAlert
- GenericTooltip
- GenericProgress
- GenericDataTable
- GenericSelect

### Form Components (14)
- GenericTextarea
- GenericCheckbox
- GenericRadio
- GenericSwitch
- GenericDatePicker
- GenericTimePicker
- GenericColorPicker
- GenericPasswordInput
- GenericSearchInput
- GenericFileUpload
- GenericMultiSelect
- GenericSlider
- GenericRating
- GenericToggle

### Data Components (5)
- GenericDataTable
- GenericChart
- GenericPagination
- GenericTimeline
- GenericCalendar

### Interactive Components (15)
- GenericDropdown
- GenericPopover
- GenericSheet
- GenericDrawer
- GenericCommand
- GenericAccordion
- GenericMenu
- GenericStepper
- GenericCounter
- GenericRange
- GenericKnob
- GenericJoystick
- GenericSegmentedControl
- GenericToggleGroup
- GenericCarousel
- GenericKanban
- GenericWizard

### Feedback Components (12)
- GenericAlert
- GenericToast
- GenericSnackbar
- GenericBanner
- GenericCallout
- GenericStatusIndicator
- GenericLoadingSpinner
- GenericProgressRing
- GenericEmptyState
- GenericBadge
- GenericLoading
- GenericProgress
- GenericTooltip

### Layout Components (8)
- GenericContainer
- GenericHeader
- GenericFooter
- GenericNavbar
- GenericLayout
- GenericSplitPane
- GenericStack
- GenericFlex

### Navigation Components (2)
- GenericTabs
- GenericBreadcrumb

### User Guidance Components (7)
- GenericTour
- GenericOnboarding
- GenericWalkthrough
- GenericTutorial
- GenericHelp
- GenericFAQ
- GenericSupport

## 🎨 Theme System

### CSS Variables
```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96%;
  --secondary-foreground: 222.2 84% 4.9%;
  --muted: 210 40% 96%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --accent: 210 40% 96%;
  --accent-foreground: 222.2 84% 4.9%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 40% 98%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --ring: 221.2 83.2% 53.3%;
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;
  --popover: 0 0% 100%;
  --popover-foreground: 222.2 84% 4.9%;
}
```

### Theme Hook
```typescript
import { useTheme } from '@/hooks/useTheme';

export function MyComponent() {
  const { theme, setTheme, colorScheme, setColorScheme } = useTheme();
  
  return (
    <div>
      <button onClick={() => setTheme('dark')}>Dark Mode</button>
      <button onClick={() => setColorScheme('blue')}>Blue Theme</button>
    </div>
  );
}
```

## 🔧 Customization

### Custom Variants
```typescript
// Extend component variants
const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        // Add your custom variants
        gradient: "bg-gradient-to-r from-primary to-secondary text-white",
        neon: "bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
        // Add your custom sizes
        xl: "h-12 rounded-lg px-10 text-base",
        xxl: "h-14 rounded-xl px-12 text-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);
```

## 📱 Responsive Design

### Breakpoints
```typescript
// Mobile-first responsive design
<div className="
  grid grid-cols-1 gap-4
  sm:grid-cols-2 sm:gap-6
  md:grid-cols-3 md:gap-8
  lg:grid-cols-4 lg:gap-10
  xl:grid-cols-5 xl:gap-12
">
  {/* Content */}
</div>
```

## ♿ Accessibility

### ARIA Support
```typescript
<GenericButton
  aria-label="Close dialog"
  aria-describedby="dialog-description"
  role="button"
  tabIndex={0}
>
  Close
</GenericButton>
```

### Keyboard Navigation
```typescript
// All interactive components support keyboard navigation
<GenericDataTable
  onKeyDown={(e) => {
    if (e.key === 'ArrowDown') {
      // Navigate to next row
    }
  }}
/>
```

## 🚀 Performance

### Tree Shaking
```typescript
// Import only what you need
import { GenericButton } from '@/components/ui/core';
// Not: import * from '@/components/ui';
```

### Lazy Loading
```typescript
import { lazy, Suspense } from 'react';

const GenericChart = lazy(() => import('@/components/ui/data/GenericChart'));

function MyComponent() {
  return (
    <Suspense fallback={<div>Loading chart...</div>}>
      <GenericChart data={chartData} />
    </Suspense>
  );
}
```

## 📦 Package.json Template

```json
{
  "name": "reusable-ui-components",
  "version": "1.0.0",
  "description": "A comprehensive collection of reusable UI components",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    "test": "jest",
    "lint": "eslint src --ext .ts,.tsx",
    "format": "prettier --write src"
  },
  "keywords": [
    "react",
    "ui",
    "components",
    "tailwindcss",
    "typescript",
    "reusable"
  ],
  "author": "Your Name",
  "license": "MIT",
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-dom": ">=18.0.0"
  },
  "dependencies": {
    "clsx": "^2.0.0",
    "class-variance-authority": "^0.7.0",
    "lucide-react": "^0.263.0"
  },
  "devDependencies": {
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "typescript": "^5.0.0",
    "tailwindcss": "^3.0.0"
  }
}
```

## 🎯 Usage Examples

### E-commerce App
```typescript
import { 
  GenericCard, 
  GenericButton, 
  GenericInput, 
  GenericDataTable,
  GenericPagination,
  GenericModal
} from '@/components/ui';

export function ProductList() {
  return (
    <GenericCard>
      <GenericDataTable
        data={products}
        columns={productColumns}
        pagination={{
          current: 1,
          total: 100,
          pageSize: 10
        }}
      />
    </GenericCard>
  );
}
```

### Dashboard App
```typescript
import { 
  GenericLayout,
  GenericHeader,
  GenericSidebar,
  GenericChart,
  GenericKanban,
  GenericCalendar
} from '@/components/ui';

export function Dashboard() {
  return (
    <GenericLayout
      header={<GenericHeader title="Dashboard" />}
      sidebar={<GenericSidebar />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <GenericChart data={salesData} type="bar" />
        <GenericKanban columns={taskColumns} />
        <GenericCalendar events={events} />
      </div>
    </GenericLayout>
  );
}
```

### Form App
```typescript
import { 
  GenericWizard,
  GenericInput,
  GenericSelect,
  GenericCheckbox,
  GenericDatePicker
} from '@/components/ui';

export function RegistrationForm() {
  return (
    <GenericWizard
      steps={[
        {
          id: 'personal',
          title: 'Personal Info',
          content: (
            <div className="space-y-4">
              <GenericInput placeholder="First Name" />
              <GenericInput placeholder="Last Name" />
              <GenericDatePicker placeholder="Birth Date" />
            </div>
          )
        },
        {
          id: 'preferences',
          title: 'Preferences',
          content: (
            <div className="space-y-4">
              <GenericSelect options={themeOptions} />
              <GenericCheckbox label="Newsletter" />
            </div>
          )
        }
      ]}
      onComplete={handleComplete}
    />
  );
}
```

## 🔄 Migration Guide

### From Material UI
```typescript
// Before (Material UI)
import { Button, TextField, Card } from '@mui/material';
<Button variant="contained" color="primary">Click</Button>
<TextField label="Name" variant="outlined" />
<Card sx={{ p: 2 }}>Content</Card>

// After (Your Library)
import { GenericButton, GenericInput, GenericCard } from '@/components/ui';
<GenericButton variant="primary">Click</GenericButton>
<GenericInput placeholder="Name" />
<GenericCard>Content</GenericCard>
```

### From Ant Design
```typescript
// Before (Ant Design)
import { Button, Input, Card } from 'antd';
<Button type="primary">Click</Button>
<Input placeholder="Name" />
<Card>Content</Card>

// After (Your Library)
import { GenericButton, GenericInput, GenericCard } from '@/components/ui';
<GenericButton variant="primary">Click</GenericButton>
<GenericInput placeholder="Name" />
<GenericCard>Content</GenericCard>
```

## 🎉 Ready to Use!

तपाईंको components library अब 100% ready छ! यसलाई कुनै पनि project मा copy-paste गरेर use गर्न सकिन्छ। सबै components:

- ✅ **Production-ready**
- ✅ **Theme-aware**
- ✅ **Responsive**
- ✅ **Accessible**
- ✅ **TypeScript supported**
- ✅ **Easy to customize**
- ✅ **Well documented**

**Happy coding! 🚀**
