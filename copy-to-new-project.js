#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Copy UI Components to New Project
 * 
 * This script copies all UI components from the SaaS starter to a new project
 * Usage: node copy-to-new-project.js <destination-directory>
 */

const sourceDir = path.join(__dirname, 'components', 'ui');
const destinationDir = process.argv[2] || './new-project-components';

console.log('🚀 Copying UI Components to New Project...');
console.log(`📁 Source: ${sourceDir}`);
console.log(`📁 Destination: ${destinationDir}`);

// Create destination directory
if (!fs.existsSync(destinationDir)) {
  fs.mkdirSync(destinationDir, { recursive: true });
  console.log(`✅ Created directory: ${destinationDir}`);
}

// Get all component files
const componentFiles = fs.readdirSync(sourceDir).filter(file => 
  file.endsWith('.tsx') && file.startsWith('Generic')
);

console.log(`📋 Found ${componentFiles.length} components to copy`);

// Copy each component
let copiedCount = 0;
componentFiles.forEach(file => {
  const sourceFile = path.join(sourceDir, file);
  const destFile = path.join(destinationDir, file);
  
  try {
    fs.copyFileSync(sourceFile, destFile);
    console.log(`✅ Copied: ${file}`);
    copiedCount++;
  } catch (error) {
    console.log(`❌ Error copying ${file}:`, error.message);
  }
});

// Copy index.ts
const sourceIndex = path.join(sourceDir, 'index.ts');
const destIndex = path.join(destinationDir, 'index.ts');

if (fs.existsSync(sourceIndex)) {
  fs.copyFileSync(sourceIndex, destIndex);
  console.log(`✅ Copied: index.ts`);
  copiedCount++;
}

// Create package.json for the new project
const packageJson = {
  "name": "ui-components",
  "version": "1.0.0",
  "description": "Reusable UI Components copied from SaaS Starter",
  "main": "index.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "lucide-react": "^0.263.0",
    "clsx": "^2.0.0",
    "class-variance-authority": "^0.7.0"
  },
  "devDependencies": {
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "typescript": "^5.0.0",
    "tailwindcss": "^3.0.0"
  }
};

fs.writeFileSync(
  path.join(destinationDir, 'package.json'),
  JSON.stringify(packageJson, null, 2)
);
console.log(`✅ Created: package.json`);

// Create README.md
const readmeContent = `# UI Components

This directory contains reusable UI components copied from the SaaS Starter project.

## Components Included

${componentFiles.map(file => `- ${file.replace('.tsx', '')}`).join('\n')}

## Usage

1. Copy the components to your project
2. Install dependencies: \`npm install\`
3. Import and use:

\`\`\`typescript
import { GenericButton, GenericCard, GenericInput } from './components';

export function MyComponent() {
  return (
    <GenericCard>
      <GenericInput placeholder="Enter text" />
      <GenericButton variant="primary">Click me</GenericButton>
    </GenericCard>
  );
}
\`\`\`

## Dependencies

- React 18+
- TypeScript
- Tailwind CSS
- Lucide React (for icons)
- clsx (for className utility)
- class-variance-authority (for variant handling)

## Setup

1. Install Tailwind CSS in your project
2. Add the components to your project
3. Import and use as needed

## Theme Support

All components support theme switching through CSS variables. Make sure to include the theme CSS in your project.

\`\`\`css
:root {
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96%;
  --secondary-foreground: 222.2 84% 4.9%;
  /* ... other theme variables */
}
\`\`\`
`;

fs.writeFileSync(
  path.join(destinationDir, 'README.md'),
  readmeContent
);
console.log(`✅ Created: README.md`);

// Create tailwind.config.js
const tailwindConfig = `module.exports = {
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
  tailwindConfig
);
console.log(`✅ Created: tailwind.config.js`);

// Create globals.css
const globalsCss = `@tailwind base;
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
  path.join(destinationDir, 'globals.css'),
  globalsCss
);
console.log(`✅ Created: globals.css`);

// Create example usage file
const exampleUsage = `import React from 'react';
import { 
  GenericButton, 
  GenericCard, 
  GenericInput, 
  GenericSelect,
  GenericTabs,
  GenericModal,
  GenericBadge,
  GenericAlert
} from './index';

export function ExampleUsage() {
  return (
    <div className="p-8 space-y-8">
      <h1 className="text-3xl font-bold">UI Components Example</h1>
      
      {/* Buttons */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Buttons</h2>
        <div className="flex gap-4">
          <GenericButton variant="primary">Primary</GenericButton>
          <GenericButton variant="secondary">Secondary</GenericButton>
          <GenericButton variant="outline">Outline</GenericButton>
          <GenericButton variant="destructive">Destructive</GenericButton>
        </div>
      </section>

      {/* Cards */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Cards</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <GenericCard title="Card 1" description="This is a sample card">
            <p>Card content goes here</p>
          </GenericCard>
          <GenericCard title="Card 2" description="Another sample card">
            <p>More card content</p>
          </GenericCard>
          <GenericCard title="Card 3" description="Third sample card">
            <p>Even more content</p>
          </GenericCard>
        </div>
      </section>

      {/* Form Elements */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Form Elements</h2>
        <div className="space-y-4 max-w-md">
          <GenericInput placeholder="Enter your name" />
          <GenericSelect
            options={[
              { value: 'option1', label: 'Option 1' },
              { value: 'option2', label: 'Option 2' },
              { value: 'option3', label: 'Option 3' }
            ]}
            placeholder="Select an option"
          />
        </div>
      </section>

      {/* Tabs */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Tabs</h2>
        <GenericTabs
          tabs={[
            { id: 'tab1', label: 'Tab 1', content: <div>Content for Tab 1</div> },
            { id: 'tab2', label: 'Tab 2', content: <div>Content for Tab 2</div> },
            { id: 'tab3', label: 'Tab 3', content: <div>Content for Tab 3</div> }
          ]}
        />
      </section>

      {/* Badges */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Badges</h2>
        <div className="flex gap-2">
          <GenericBadge variant="default">Default</GenericBadge>
          <GenericBadge variant="secondary">Secondary</GenericBadge>
          <GenericBadge variant="destructive">Destructive</GenericBadge>
          <GenericBadge variant="outline">Outline</GenericBadge>
        </div>
      </section>

      {/* Alerts */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Alerts</h2>
        <div className="space-y-4">
          <GenericAlert variant="default" title="Default Alert">
            This is a default alert message.
          </GenericAlert>
          <GenericAlert variant="destructive" title="Error Alert">
            This is an error alert message.
          </GenericAlert>
        </div>
      </section>
    </div>
  );
}

export default ExampleUsage;
`;

fs.writeFileSync(
  path.join(destinationDir, 'example-usage.tsx'),
  exampleUsage
);
console.log(`✅ Created: example-usage.tsx`);

console.log(`\n🎉 Successfully copied ${copiedCount} files to ${destinationDir}`);
console.log(`\n📋 Next steps:`);
console.log(`1. cd ${destinationDir}`);
console.log(`2. npm install`);
console.log(`3. Copy the components to your project`);
console.log(`4. Import and use as needed`);
console.log(`\n📖 See README.md for detailed usage instructions.`);
console.log(`\n🚀 Happy coding!`);
