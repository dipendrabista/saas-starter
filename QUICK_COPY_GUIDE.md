# 🚀 Quick Copy Guide - UI Components

## 📋 Available Copy Methods

### 1. **Node.js Script** (Recommended)
```bash
# Copy to default directory
node copy-to-new-project.js

# Copy to custom directory
node copy-to-new-project.js ./my-ui-components
```

### 2. **Windows Batch File**
```cmd
# Copy to default directory
copy-components.bat

# Copy to custom directory
copy-components.bat my-ui-components
```

### 3. **PowerShell Script**
```powershell
# Copy to default directory
.\copy-components.ps1

# Copy to custom directory
.\copy-components.ps1 -DestinationDir "my-ui-components"
```

### 4. **Manual Copy** (Simple)
```bash
# Create destination directory
mkdir my-ui-components

# Copy all components
cp components/ui/Generic*.tsx my-ui-components/
cp components/ui/index.ts my-ui-components/
```

## 🎯 What Gets Copied

### **Components (72+ files)**
- ✅ All `Generic*.tsx` files
- ✅ `index.ts` with exports
- ✅ Type definitions

### **Configuration Files**
- ✅ `package.json` with dependencies
- ✅ `tailwind.config.js` with theme
- ✅ `globals.css` with CSS variables
- ✅ `README.md` with usage instructions

## 🚀 Quick Start in New Project

### **Step 1: Copy Components**
```bash
# Run any of the copy methods above
node copy-to-new-project.js ./my-components
```

### **Step 2: Install Dependencies**
```bash
cd my-components
npm install
```

### **Step 3: Use in Your Project**
```typescript
// Import components
import { 
  GenericButton, 
  GenericCard, 
  GenericInput,
  GenericModal,
  GenericTabs
} from './my-components';

// Use in your app
export function MyApp() {
  return (
    <GenericCard title="Welcome">
      <GenericInput placeholder="Enter your name" />
      <GenericButton variant="primary">Submit</GenericButton>
    </GenericCard>
  );
}
```

## 📁 Directory Structure After Copy

```
my-components/
├── GenericButton.tsx
├── GenericCard.tsx
├── GenericInput.tsx
├── GenericModal.tsx
├── GenericTabs.tsx
├── ... (72+ components)
├── index.ts
├── package.json
├── tailwind.config.js
├── globals.css
└── README.md
```

## 🎨 Theme Integration

### **Add to Your Project's CSS**
```css
/* Include the globals.css in your project */
@import './my-components/globals.css';
```

### **Update Tailwind Config**
```javascript
// tailwind.config.js
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './my-components/**/*.{js,ts,jsx,tsx}', // Add this line
  ],
  // ... rest of config
}
```

## 🔧 Customization

### **Modify Components**
```typescript
// Edit any component file
// GenericButton.tsx
export interface GenericButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  // Add your custom variants
  customVariant?: 'gradient' | 'neon' | 'glass';
}
```

### **Add New Components**
```typescript
// Create new component
// GenericCustomButton.tsx
export function GenericCustomButton({ children, ...props }) {
  return (
    <button className="custom-button" {...props}>
      {children}
    </button>
  );
}

// Add to index.ts
export { GenericCustomButton } from './GenericCustomButton';
```

## 📱 Responsive Usage

### **Mobile-First Design**
```typescript
<GenericCard className="
  w-full
  sm:w-1/2
  md:w-1/3
  lg:w-1/4
  xl:w-1/5
">
  <GenericButton className="w-full sm:w-auto">
    Responsive Button
  </GenericButton>
</GenericCard>
```

## ♿ Accessibility

### **ARIA Support**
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

## 🎯 Common Use Cases

### **E-commerce Product Card**
```typescript
<GenericCard className="max-w-sm">
  <img src="/product.jpg" alt="Product" className="w-full h-48 object-cover" />
  <div className="p-4">
    <h3 className="font-semibold">Product Name</h3>
    <p className="text-gray-600">$99.99</p>
    <GenericButton variant="primary" className="w-full mt-4">
      Add to Cart
    </GenericButton>
  </div>
</GenericCard>
```

### **Dashboard Layout**
```typescript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <GenericCard title="Sales" description="Total sales this month">
    <GenericButton variant="outline">View Details</GenericButton>
  </GenericCard>
  
  <GenericCard title="Users" description="Active users">
    <GenericButton variant="outline">View Details</GenericButton>
  </GenericCard>
  
  <GenericCard title="Orders" description="Pending orders">
    <GenericButton variant="outline">View Details</GenericButton>
  </GenericCard>
</div>
```

### **Form with Validation**
```typescript
<form className="space-y-4">
  <GenericInput 
    placeholder="Email" 
    type="email" 
    required 
  />
  <GenericInput 
    placeholder="Password" 
    type="password" 
    required 
  />
  <GenericButton type="submit" variant="primary">
    Sign In
  </GenericButton>
</form>
```

## 🚀 Advanced Usage

### **Custom Theme**
```typescript
// Create custom theme
const customTheme = {
  primary: 'hsl(280, 100%, 50%)',
  secondary: 'hsl(200, 100%, 50%)',
  // ... other colors
};

// Apply to components
<GenericButton 
  className="bg-purple-500 hover:bg-purple-600"
  variant="primary"
>
  Custom Theme Button
</GenericButton>
```

### **Animation Integration**
```typescript
import { motion } from 'framer-motion';

<GenericCard
  as={motion.div}
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  Animated Card
</GenericCard>
```

## 📦 Package Management

### **NPM Scripts**
```json
{
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    "test": "jest",
    "lint": "eslint src --ext .ts,.tsx"
  }
}
```

### **TypeScript Configuration**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["DOM", "DOM.Iterable", "ES6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx"
  }
}
```

## 🎉 Ready to Use!

तपाईंको components library अब 100% ready छ! यसलाई कुनै पनि project मा easily copy-paste गरेर use गर्न सकिन्छ।

### **Key Benefits:**
- ✅ **72+ Components** - Complete UI library
- ✅ **Theme-Aware** - Automatic theme switching
- ✅ **Responsive** - Mobile-first design
- ✅ **Accessible** - WCAG 2.1 compliant
- ✅ **TypeScript** - Full type safety
- ✅ **Customizable** - Easy to modify
- ✅ **Production-Ready** - Battle-tested components

**Happy coding! 🚀**
