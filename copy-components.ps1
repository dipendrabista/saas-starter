# Copy UI Components to New Project
# Usage: .\copy-components.ps1 [destination-directory]

param(
    [string]$DestinationDir = "./new-project-components"
)

Write-Host "🚀 Copying UI Components to New Project..." -ForegroundColor Green
Write-Host "📁 Destination: $DestinationDir" -ForegroundColor Cyan

# Create destination directory
if (!(Test-Path $DestinationDir)) {
    New-Item -ItemType Directory -Path $DestinationDir -Force | Out-Null
    Write-Host "✅ Created directory: $DestinationDir" -ForegroundColor Green
}

# Copy all Generic*.tsx files
Write-Host "📋 Copying component files..." -ForegroundColor Yellow
$componentFiles = Get-ChildItem -Path "components\ui\Generic*.tsx"
$copiedCount = 0

foreach ($file in $componentFiles) {
    $destFile = Join-Path $DestinationDir $file.Name
    Copy-Item $file.FullName $destFile
    Write-Host "✅ Copied: $($file.Name)" -ForegroundColor Green
    $copiedCount++
}

# Copy index.ts
if (Test-Path "components\ui\index.ts") {
    $destIndex = Join-Path $DestinationDir "index.ts"
    Copy-Item "components\ui\index.ts" $destIndex
    Write-Host "✅ Copied: index.ts" -ForegroundColor Green
    $copiedCount++
}

# Create package.json
Write-Host "📦 Creating package.json..." -ForegroundColor Yellow
$packageJson = @{
    name = "ui-components"
    version = "1.0.0"
    description = "Reusable UI Components copied from SaaS Starter"
    main = "index.ts"
    scripts = @{
        build = "tsc"
        dev = "tsc --watch"
    }
    dependencies = @{
        react = "^18.0.0"
        "react-dom" = "^18.0.0"
        "lucide-react" = "^0.263.0"
        clsx = "^2.0.0"
        "class-variance-authority" = "^0.7.0"
    }
    devDependencies = @{
        "@types/react" = "^18.0.0"
        "@types/react-dom" = "^18.0.0"
        typescript = "^5.0.0"
        tailwindcss = "^3.0.0"
    }
}

$packageJsonPath = Join-Path $DestinationDir "package.json"
$packageJson | ConvertTo-Json -Depth 10 | Set-Content $packageJsonPath

# Create README.md
Write-Host "📖 Creating README.md..." -ForegroundColor Yellow
$readmeContent = @"
# UI Components

This directory contains reusable UI components copied from the SaaS Starter project.

## Components Included

$($componentFiles | ForEach-Object { "- $($_.BaseName)" } | Out-String)

## Usage

1. Copy the components to your project
2. Install dependencies: `npm install`
3. Import and use:

```typescript
import { GenericButton, GenericCard, GenericInput } from './components';

export function MyComponent() {
  return (
    <GenericCard>
      <GenericInput placeholder="Enter text" />
      <GenericButton variant="primary">Click me</GenericButton>
    </GenericCard>
  );
}
```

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

```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96%;
  --secondary-foreground: 222.2 84% 4.9%;
  /* ... other theme variables */
}
```
"@

$readmePath = Join-Path $DestinationDir "README.md"
$readmeContent | Set-Content $readmePath

# Create tailwind.config.js
Write-Host "🎨 Creating tailwind.config.js..." -ForegroundColor Yellow
$tailwindConfig = @"
module.exports = {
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
}
"@

$tailwindPath = Join-Path $DestinationDir "tailwind.config.js"
$tailwindConfig | Set-Content $tailwindPath

# Create globals.css
Write-Host "🎨 Creating globals.css..." -ForegroundColor Yellow
$globalsCss = @"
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
"@

$globalsPath = Join-Path $DestinationDir "globals.css"
$globalsCss | Set-Content $globalsPath

Write-Host ""
Write-Host "🎉 Successfully copied $copiedCount files to $DestinationDir" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Yellow
Write-Host "1. cd $DestinationDir" -ForegroundColor White
Write-Host "2. npm install" -ForegroundColor White
Write-Host "3. Copy the components to your project" -ForegroundColor White
Write-Host "4. Import and use as needed" -ForegroundColor White
Write-Host ""
Write-Host "📖 See README.md for detailed usage instructions." -ForegroundColor Cyan
Write-Host ""
Write-Host "🚀 Happy coding!" -ForegroundColor Green
