#!/bin/bash

# Setup New Project with Reusable UI Components
# Usage: ./setup-new-project.sh <project-name>

PROJECT_NAME=${1:-"my-ui-project"}
PROJECT_DIR="./$PROJECT_NAME"

echo "🚀 Setting up new project: $PROJECT_NAME"

# Create project directory
mkdir -p $PROJECT_DIR
cd $PROJECT_DIR

echo "📁 Created project directory: $PROJECT_DIR"

# Initialize package.json
cat > package.json << EOF
{
  "name": "$PROJECT_NAME",
  "version": "1.0.0",
  "description": "A new project with reusable UI components",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "next": "^14.0.0",
    "tailwindcss": "^3.0.0",
    "lucide-react": "^0.263.0",
    "clsx": "^2.0.0",
    "class-variance-authority": "^0.7.0"
  },
  "devDependencies": {
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "typescript": "^5.0.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "^14.0.0"
  }
}
EOF

echo "✅ Created package.json"

# Create Next.js structure
mkdir -p src/app src/components src/lib src/hooks src/utils src/types

echo "📁 Created Next.js directory structure"

# Create next.config.js
cat > next.config.js << EOF
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
}

module.exports = nextConfig
EOF

echo "✅ Created next.config.js"

# Create tailwind.config.js
cat > tailwind.config.js << EOF
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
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
}
EOF

echo "✅ Created tailwind.config.js"

# Create postcss.config.js
cat > postcss.config.js << EOF
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
EOF

echo "✅ Created postcss.config.js"

# Create tsconfig.json
cat > tsconfig.json << EOF
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
EOF

echo "✅ Created tsconfig.json"

# Create globals.css
mkdir -p src/app
cat > src/app/globals.css << EOF
@tailwind base;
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
}
EOF

echo "✅ Created globals.css"

# Create layout.tsx
cat > src/app/layout.tsx << EOF
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '$PROJECT_NAME',
  description: 'A new project with reusable UI components',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
EOF

echo "✅ Created layout.tsx"

# Create page.tsx
cat > src/app/page.tsx << EOF
import { GenericButton, GenericCard, GenericInput } from '@/components/ui'

export default function Home() {
  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-foreground">
            Welcome to $PROJECT_NAME
          </h1>
          <p className="text-xl text-muted-foreground">
            Built with reusable UI components
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <GenericCard title="Sample Card" description="This is a sample card component">
            <div className="space-y-4">
              <GenericInput placeholder="Enter your name" />
              <GenericButton variant="primary" className="w-full">
                Click me
              </GenericButton>
            </div>
          </GenericCard>

          <GenericCard title="Another Card" description="Another sample card">
            <div className="space-y-4">
              <GenericInput placeholder="Email address" type="email" />
              <GenericButton variant="outline" className="w-full">
                Subscribe
              </GenericButton>
            </div>
          </GenericCard>

          <GenericCard title="Third Card" description="Third sample card">
            <div className="space-y-4">
              <GenericInput placeholder="Search..." />
              <GenericButton variant="secondary" className="w-full">
                Search
              </GenericButton>
            </div>
          </GenericCard>
        </div>

        <div className="text-center">
          <p className="text-muted-foreground">
            Start building your app with these reusable components!
          </p>
        </div>
      </div>
    </main>
  )
}
EOF

echo "✅ Created page.tsx"

# Create utils/cn.ts
cat > src/lib/cn.ts << EOF
import { type ClassValue, clsx } from "clsx"

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}
EOF

echo "✅ Created utils/cn.ts"

# Create components/ui/index.ts (placeholder)
cat > src/components/ui/index.ts << EOF
// Import your UI components here
// Example:
// export { GenericButton } from './GenericButton'
// export { GenericCard } from './GenericCard'
// export { GenericInput } from './GenericInput'

// For now, we'll create placeholder components
export const GenericButton = ({ children, variant = 'primary', className, ...props }: any) => (
  <button 
    className={\`px-4 py-2 rounded-md font-medium transition-colors \${
      variant === 'primary' ? 'bg-primary text-primary-foreground hover:bg-primary/90' :
      variant === 'outline' ? 'border border-input hover:bg-accent hover:text-accent-foreground' :
      variant === 'secondary' ? 'bg-secondary text-secondary-foreground hover:bg-secondary/80' :
      'bg-primary text-primary-foreground hover:bg-primary/90'
    } \${className}\`}
    {...props}
  >
    {children}
  </button>
)

export const GenericCard = ({ title, description, children, className, ...props }: any) => (
  <div className={\`rounded-lg border bg-card text-card-foreground shadow-sm \${className}\`} {...props}>
    <div className="p-6">
      {title && <h3 className="text-lg font-semibold mb-2">{title}</h3>}
      {description && <p className="text-sm text-muted-foreground mb-4">{description}</p>}
      {children}
    </div>
  </div>
)

export const GenericInput = ({ className, ...props }: any) => (
  <input
    className={\`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 \${className}\`}
    {...props}
  />
)
EOF

echo "✅ Created placeholder UI components"

# Create .gitignore
cat > .gitignore << EOF
# See https://help.github.com/articles/ignoring-files/ for more about ignoring files.

# dependencies
/node_modules
/.pnp
.pnp.js

# testing
/coverage

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env files
.env*.local

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts
EOF

echo "✅ Created .gitignore"

# Create README.md
cat > README.md << EOF
# $PROJECT_NAME

A new project built with reusable UI components.

## Getting Started

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

3. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Features

- ⚛️ React 18
- 🎨 Tailwind CSS
- 📱 Responsive design
- 🎯 TypeScript
- 🚀 Next.js 14
- ♿ Accessible components

## Components

This project uses reusable UI components. To add more components:

1. Copy components from your component library
2. Add them to \`src/components/ui/\`
3. Export them in \`src/components/ui/index.ts\`
4. Use them in your pages

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [React Documentation](https://react.dev)
EOF

echo "✅ Created README.md"

echo ""
echo "🎉 Project setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. cd $PROJECT_DIR"
echo "2. npm install"
echo "3. npm run dev"
echo "4. Open http://localhost:3000"
echo ""
echo "📁 Project structure:"
echo "├── src/"
echo "│   ├── app/"
echo "│   │   ├── globals.css"
echo "│   │   ├── layout.tsx"
echo "│   │   └── page.tsx"
echo "│   ├── components/"
echo "│   │   └── ui/"
echo "│   │       └── index.ts"
echo "│   └── lib/"
echo "│       └── cn.ts"
echo "├── package.json"
echo "├── tailwind.config.js"
echo "├── tsconfig.json"
echo "└── README.md"
echo ""
echo "🚀 Happy coding!"
