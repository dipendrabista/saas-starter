#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Copy Reusable UI Components Script
 * 
 * This script copies all UI components to a new project directory
 * Usage: node copy-components.js <destination-directory>
 */

const sourceDir = path.join(__dirname, 'components', 'ui');
const destinationDir = process.argv[2] || './reusable-ui-components';

// Create destination directory structure
const directories = [
  'components/core',
  'components/forms',
  'components/data',
  'components/interactive',
  'components/feedback',
  'components/layout',
  'components/navigation',
  'components/guidance',
  'hooks',
  'utils',
  'types',
  'styles'
];

// Create directories
directories.forEach(dir => {
  const fullPath = path.join(destinationDir, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  }
});

// Component mapping by category
const componentCategories = {
  core: [
    'GenericButton.tsx',
    'GenericCard.tsx',
    'GenericInput.tsx',
    'GenericModal.tsx',
    'GenericBadge.tsx',
    'GenericLoading.tsx',
    'GenericTabs.tsx',
    'GenericAlert.tsx',
    'GenericTooltip.tsx',
    'GenericProgress.tsx',
    'GenericDataTable.tsx',
    'GenericSelect.tsx'
  ],
  forms: [
    'GenericTextarea.tsx',
    'GenericCheckbox.tsx',
    'GenericRadio.tsx',
    'GenericSwitch.tsx',
    'GenericDatePicker.tsx',
    'GenericTimePicker.tsx',
    'GenericColorPicker.tsx',
    'GenericPasswordInput.tsx',
    'GenericSearchInput.tsx',
    'GenericFileUpload.tsx',
    'GenericMultiSelect.tsx',
    'GenericSlider.tsx',
    'GenericRating.tsx',
    'GenericToggle.tsx'
  ],
  data: [
    'GenericChart.tsx',
    'GenericPagination.tsx',
    'GenericTimeline.tsx',
    'GenericCalendar.tsx'
  ],
  interactive: [
    'GenericDropdown.tsx',
    'GenericPopover.tsx',
    'GenericSheet.tsx',
    'GenericDrawer.tsx',
    'GenericCommand.tsx',
    'GenericAccordion.tsx',
    'GenericMenu.tsx',
    'GenericStepper.tsx',
    'GenericCounter.tsx',
    'GenericRange.tsx',
    'GenericKnob.tsx',
    'GenericJoystick.tsx',
    'GenericSegmentedControl.tsx',
    'GenericToggleGroup.tsx',
    'GenericCarousel.tsx',
    'GenericKanban.tsx',
    'GenericWizard.tsx'
  ],
  feedback: [
    'GenericToast.tsx',
    'GenericSnackbar.tsx',
    'GenericBanner.tsx',
    'GenericCallout.tsx',
    'GenericStatusIndicator.tsx',
    'GenericLoadingSpinner.tsx',
    'GenericProgressRing.tsx',
    'GenericEmptyState.tsx'
  ],
  layout: [
    'GenericContainer.tsx',
    'GenericHeader.tsx',
    'GenericFooter.tsx',
    'GenericNavbar.tsx',
    'GenericLayout.tsx',
    'GenericSplitPane.tsx',
    'GenericStack.tsx',
    'GenericFlex.tsx'
  ],
  navigation: [
    'GenericBreadcrumb.tsx'
  ],
  guidance: [
    'GenericTour.tsx',
    'GenericOnboarding.tsx',
    'GenericWalkthrough.tsx',
    'GenericTutorial.tsx',
    'GenericHelp.tsx',
    'GenericFAQ.tsx',
    'GenericSupport.tsx'
  ]
};

// Copy components
let totalCopied = 0;
Object.entries(componentCategories).forEach(([category, components]) => {
  const categoryDir = path.join(destinationDir, 'components', category);
  
  components.forEach(component => {
    const sourceFile = path.join(sourceDir, component);
    const destFile = path.join(categoryDir, component);
    
    if (fs.existsSync(sourceFile)) {
      fs.copyFileSync(sourceFile, destFile);
      console.log(`✅ Copied ${component} to components/${category}/`);
      totalCopied++;
    } else {
      console.log(`⚠️  Component not found: ${component}`);
    }
  });
});

// Copy index files
const createIndexFile = (category, components) => {
  const indexContent = `// ${category.charAt(0).toUpperCase() + category.slice(1)} Components
${components.map(comp => `export { default as ${comp.replace('.tsx', '')} } from './${comp}';`).join('\n')}
`;
  
  const indexPath = path.join(destinationDir, 'components', category, 'index.ts');
  fs.writeFileSync(indexPath, indexContent);
  console.log(`✅ Created index.ts for components/${category}/`);
};

Object.entries(componentCategories).forEach(([category, components]) => {
  createIndexFile(category, components);
});

// Create main index file
const mainIndexContent = `// Reusable UI Components Library
// Generated on ${new Date().toISOString()}

// Core Components
export * from './core';

// Form Components  
export * from './forms';

// Data Components
export * from './data';

// Interactive Components
export * from './interactive';

// Feedback Components
export * from './feedback';

// Layout Components
export * from './layout';

// Navigation Components
export * from './navigation';

// User Guidance Components
export * from './guidance';
`;

fs.writeFileSync(path.join(destinationDir, 'components', 'index.ts'), mainIndexContent);
console.log(`✅ Created main components/index.ts`);

// Copy hooks
const hooks = [
  'useTheme.ts',
  'useLocalStorage.ts', 
  'useDebounce.ts',
  'useClickOutside.ts'
];

hooks.forEach(hook => {
  const sourceFile = path.join(__dirname, 'hooks', hook);
  const destFile = path.join(destinationDir, 'hooks', hook);
  
  if (fs.existsSync(sourceFile)) {
    fs.copyFileSync(sourceFile, destFile);
    console.log(`✅ Copied ${hook} to hooks/`);
  }
});

// Create hooks index
const hooksIndexContent = `// Hooks
export { useTheme } from './useTheme';
export { useLocalStorage } from './useLocalStorage';
export { useDebounce } from './useDebounce';
export { useClickOutside } from './useClickOutside';
`;

fs.writeFileSync(path.join(destinationDir, 'hooks', 'index.ts'), hooksIndexContent);

// Copy utils
const utils = [
  'cn.ts'
];

utils.forEach(util => {
  const sourceFile = path.join(__dirname, 'lib', util);
  const destFile = path.join(destinationDir, 'utils', util);
  
  if (fs.existsSync(sourceFile)) {
    fs.copyFileSync(sourceFile, destFile);
    console.log(`✅ Copied ${util} to utils/`);
  }
});

// Create utils index
const utilsIndexContent = `// Utils
export { cn } from './cn';
`;

fs.writeFileSync(path.join(destinationDir, 'utils', 'index.ts'), utilsIndexContent);

// Copy package.json template
fs.copyFileSync(
  path.join(__dirname, 'package-template.json'),
  path.join(destinationDir, 'package.json')
);
console.log(`✅ Copied package.json template`);

// Copy README
fs.copyFileSync(
  path.join(__dirname, 'REUSABLE_COMPONENTS_GUIDE.md'),
  path.join(destinationDir, 'README.md')
);
console.log(`✅ Copied README.md`);

// Create TypeScript config
const tsConfigContent = {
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
    "jsx": "react-jsx",
    "declaration": true,
    "outDir": "./dist",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
};

fs.writeFileSync(
  path.join(destinationDir, 'tsconfig.json'),
  JSON.stringify(tsConfigContent, null, 2)
);
console.log(`✅ Created tsconfig.json`);

// Create Tailwind config
const tailwindConfigContent = `module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
}`;

fs.writeFileSync(
  path.join(destinationDir, 'tailwind.config.js'),
  tailwindConfigContent
);
console.log(`✅ Created tailwind.config.js`);

// Create CSS file
const cssContent = `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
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
    --radius: 0.5rem;
  }

  .dark {
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 84% 4.9%;
    --secondary: 222.2 84% 4.9%;
    --secondary-foreground: 210 40% 98%;
    --muted: 222.2 84% 4.9%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 222.2 84% 4.9%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 222.2 84% 4.9%;
    --input: 222.2 84% 4.9%;
    --ring: 212.7 26.8% 83.9%;
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}`;

fs.writeFileSync(
  path.join(destinationDir, 'styles', 'globals.css'),
  cssContent
);
console.log(`✅ Created styles/globals.css`);

console.log(`\n🎉 Successfully copied ${totalCopied} components to ${destinationDir}`);
console.log(`\n📋 Next steps:`);
console.log(`1. cd ${destinationDir}`);
console.log(`2. npm install`);
console.log(`3. npm run build`);
console.log(`4. Start using the components in your project!`);
console.log(`\n📖 See README.md for detailed usage instructions.`);
