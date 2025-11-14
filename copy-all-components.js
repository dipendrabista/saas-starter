#!/usr/bin/env node

/**
 * Enhanced Copy All Components Script
 * 
 * This script copies all UI components to a new project directory
 * with proper organization and dependencies
 */

const fs = require('fs');
const path = require('path');

// Configuration
const COMPONENTS_DIR = './components';
const DESTINATION_DIR = process.argv[2] || './copied-components';
const COPY_CONFIG = {
  // Core components to always copy
  core: ['core', 'forms', 'data', 'interactive', 'feedback', 'layout', 'navigation', 'guidance'],
  
  // Advanced components
  advanced: ['advanced'],
  
  // Utility components
  utility: ['utility'],
  
  // Specialized components (optional)
  specialized: ['audit', 'auth', 'calendar', 'communication', 'dashboard', 'file-management', 'onboarding', 'rbac', 'stripe', 'subscription', 'wizard', 'sections'],
  
  // Common components (legacy)
  common: ['common'],
  
  // Dependencies to copy
  dependencies: [
    'lib/utils.ts',
    'hooks/useTheme.ts',
    'hooks/useLocalStorage.ts',
    'hooks/useDebounce.ts',
    'hooks/useClickOutside.ts',
    'hooks/useKeyPress.ts',
    'hooks/useCopyToClipboard.ts',
    'hooks/useIntersectionObserver.ts',
    'hooks/useMediaQuery.ts',
    'hooks/useWindowSize.ts',
  ],
  
  // Configuration files
  config: [
    'tailwind.config.js',
    'postcss.config.js',
    'tsconfig.json',
  ],
  
  // Package dependencies
  packageDependencies: {
    'lucide-react': '^0.263.1',
    'clsx': '^1.2.1',
    'tailwind-merge': '^1.14.0',
    'chart.js': '^4.3.0',
    'react-chartjs-2': '^5.2.0',
  }
};

// Utility functions
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function copyFile(src, dest) {
  const destDir = path.dirname(dest);
  ensureDir(destDir);
  fs.copyFileSync(src, dest);
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  
  ensureDir(dest);
  const items = fs.readdirSync(src);
  
  items.forEach(item => {
    const srcPath = path.join(src, item);
    const destPath = path.join(dest, item);
    
    if (fs.statSync(srcPath).isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      copyFile(srcPath, destPath);
    }
  });
}

function createPackageJson() {
  const packageJson = {
    name: 'reusable-ui-components',
    version: '1.0.0',
    description: 'A collection of reusable UI components',
    main: 'index.ts',
    types: 'index.ts',
    scripts: {
      build: 'tsc',
      dev: 'tsc --watch',
    },
    dependencies: COPY_CONFIG.packageDependencies,
    devDependencies: {
      '@types/react': '^18.2.0',
      '@types/react-dom': '^18.2.0',
      'typescript': '^5.0.0',
    },
    peerDependencies: {
      'react': '^18.0.0',
      'react-dom': '^18.0.0',
    },
  };
  
  fs.writeFileSync(
    path.join(DESTINATION_DIR, 'package.json'),
    JSON.stringify(packageJson, null, 2)
  );
}

function createMainIndex() {
  const indexContent = `/**
 * Reusable UI Components Library
 * 
 * This file exports all available components
 */

// Core Components
export * from './core';
export * from './forms';
export * from './data';
export * from './interactive';
export * from './feedback';
export * from './layout';
export * from './navigation';
export * from './guidance';

// Advanced Components
export * from './advanced';

// Utility Components
export * from './utility';

// Common Components (Legacy)
export * from './common';
`;

  fs.writeFileSync(path.join(DESTINATION_DIR, 'index.ts'), indexContent);
}

function createReadme() {
  const readmeContent = `# Reusable UI Components Library

A comprehensive collection of reusable UI components built with React and TypeScript.

## Features

- 🎨 **Theme-aware**: All components support light/dark themes
- 📱 **Responsive**: Mobile-first design with responsive breakpoints
- ♿ **Accessible**: Built with accessibility in mind
- 🎯 **TypeScript**: Full TypeScript support with proper types
- 🎨 **Customizable**: Highly customizable with props and CSS classes
- 📦 **Tree-shakable**: Import only what you need

## Installation

\`\`\`bash
npm install reusable-ui-components
\`\`\`

## Usage

\`\`\`tsx
import { GenericButton, GenericCard, GenericInput } from 'reusable-ui-components';

function App() {
  return (
    <div>
      <GenericCard>
        <GenericInput placeholder="Enter your name" />
        <GenericButton>Submit</GenericButton>
      </GenericCard>
    </div>
  );
}
\`\`\`

## Components

### Core Components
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

### Form Components
- GenericTextarea
- GenericCheckbox
- GenericRadio
- GenericSwitch
- GenericDatePicker
- GenericMultiSelect
- GenericSlider
- GenericRating
- GenericToggle
- GenericFileUpload

### Data Components
- GenericDataTable
- GenericChart
- GenericPagination
- GenericBreadcrumb
- GenericCarousel
- GenericTimeline
- GenericKanban
- GenericWizard
- GenericCalendar

### Interactive Components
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

### Advanced Components
- GenericKnob
- GenericJoystick
- GenericSegmentedControl
- GenericToggleGroup

### Utility Components
- GenericCopyButton
- GenericScrollToTop

## Styling

All components use Tailwind CSS classes and can be customized using the \`className\` prop.

## License

MIT
`;

  fs.writeFileSync(path.join(DESTINATION_DIR, 'README.md'), readmeContent);
}

function createTypeScriptConfig() {
  const tsConfig = {
    compilerOptions: {
      target: 'ES2020',
      lib: ['DOM', 'DOM.Iterable', 'ES6'],
      allowJs: true,
      skipLibCheck: true,
      strict: true,
      forceConsistentCasingInFileNames: true,
      noEmit: true,
      esModuleInterop: true,
      module: 'esnext',
      moduleResolution: 'node',
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: 'react-jsx',
      declaration: true,
      declarationMap: true,
      sourceMap: true,
      outDir: './dist',
    },
    include: ['**/*.ts', '**/*.tsx'],
    exclude: ['node_modules', 'dist'],
  };

  fs.writeFileSync(
    path.join(DESTINATION_DIR, 'tsconfig.json'),
    JSON.stringify(tsConfig, null, 2)
  );
}

// Main execution
function main() {
  console.log('🚀 Starting component copy process...');
  
  // Create destination directory
  ensureDir(DESTINATION_DIR);
  
  // Copy core components
  console.log('📦 Copying core components...');
  COPY_CONFIG.core.forEach(category => {
    const src = path.join(COMPONENTS_DIR, category);
    const dest = path.join(DESTINATION_DIR, category);
    copyDir(src, dest);
  });
  
  // Copy advanced components
  console.log('⚡ Copying advanced components...');
  COPY_CONFIG.advanced.forEach(category => {
    const src = path.join(COMPONENTS_DIR, category);
    const dest = path.join(DESTINATION_DIR, category);
    copyDir(src, dest);
  });
  
  // Copy utility components
  console.log('🔧 Copying utility components...');
  COPY_CONFIG.utility.forEach(category => {
    const src = path.join(COMPONENTS_DIR, category);
    const dest = path.join(DESTINATION_DIR, category);
    copyDir(src, dest);
  });
  
  // Copy common components
  console.log('📚 Copying common components...');
  COPY_CONFIG.common.forEach(category => {
    const src = path.join(COMPONENTS_DIR, category);
    const dest = path.join(DESTINATION_DIR, category);
    copyDir(src, dest);
  });
  
  // Copy dependencies
  console.log('📋 Copying dependencies...');
  COPY_CONFIG.dependencies.forEach(dep => {
    const src = path.join('.', dep);
    const dest = path.join(DESTINATION_DIR, dep);
    copyFile(src, dest);
  });
  
  // Copy config files
  console.log('⚙️ Copying configuration files...');
  COPY_CONFIG.config.forEach(config => {
    const src = path.join('.', config);
    const dest = path.join(DESTINATION_DIR, config);
    copyFile(src, dest);
  });
  
  // Create package.json
  console.log('📄 Creating package.json...');
  createPackageJson();
  
  // Create main index
  console.log('📝 Creating main index...');
  createMainIndex();
  
  // Create README
  console.log('📖 Creating README...');
  createReadme();
  
  // Create TypeScript config
  console.log('🔧 Creating TypeScript config...');
  createTypeScriptConfig();
  
  console.log('✅ Component copy process completed!');
  console.log(`📁 Components copied to: ${DESTINATION_DIR}`);
  console.log('📋 Next steps:');
  console.log('1. cd ' + DESTINATION_DIR);
  console.log('2. npm install');
  console.log('3. npm run build');
  console.log('4. Use in your project!');
}

// Run the script
main();
