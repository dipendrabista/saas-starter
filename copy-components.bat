@echo off
echo 🚀 Copying UI Components to New Project...
echo.

REM Get destination directory from command line argument or use default
set DEST_DIR=%1
if "%DEST_DIR%"=="" set DEST_DIR=./new-project-components

echo 📁 Destination: %DEST_DIR%
echo.

REM Create destination directory
if not exist "%DEST_DIR%" mkdir "%DEST_DIR%"
echo ✅ Created directory: %DEST_DIR%

REM Copy all Generic*.tsx files
echo 📋 Copying component files...
for %%f in (components\ui\Generic*.tsx) do (
    copy "%%f" "%DEST_DIR%\" >nul
    echo ✅ Copied: %%~nxf
)

REM Copy index.ts
if exist "components\ui\index.ts" (
    copy "components\ui\index.ts" "%DEST_DIR%\" >nul
    echo ✅ Copied: index.ts
)

REM Create package.json
echo 📦 Creating package.json...
(
echo {
echo   "name": "ui-components",
echo   "version": "1.0.0",
echo   "description": "Reusable UI Components copied from SaaS Starter",
echo   "main": "index.ts",
echo   "scripts": {
echo     "build": "tsc",
echo     "dev": "tsc --watch"
echo   },
echo   "dependencies": {
echo     "react": "^18.0.0",
echo     "react-dom": "^18.0.0",
echo     "lucide-react": "^0.263.0",
echo     "clsx": "^2.0.0",
echo     "class-variance-authority": "^0.7.0"
echo   },
echo   "devDependencies": {
echo     "@types/react": "^18.0.0",
echo     "@types/react-dom": "^18.0.0",
echo     "typescript": "^5.0.0",
echo     "tailwindcss": "^3.0.0"
echo   }
echo }
) > "%DEST_DIR%\package.json"

REM Create README.md
echo 📖 Creating README.md...
(
echo # UI Components
echo.
echo This directory contains reusable UI components copied from the SaaS Starter project.
echo.
echo ## Usage
echo.
echo 1. Copy the components to your project
echo 2. Install dependencies: `npm install`
echo 3. Import and use:
echo.
echo ```typescript
echo import { GenericButton, GenericCard, GenericInput } from './components';
echo.
echo export function MyComponent() {
echo   return (
echo     <GenericCard>
echo       <GenericInput placeholder="Enter text" />
echo       <GenericButton variant="primary">Click me</GenericButton>
echo     </GenericCard>
echo   );
echo }
echo ```
echo.
echo ## Dependencies
echo.
echo - React 18+
echo - TypeScript
echo - Tailwind CSS
echo - Lucide React (for icons)
echo - clsx (for className utility)
echo - class-variance-authority (for variant handling)
) > "%DEST_DIR%\README.md"

REM Create tailwind.config.js
echo 🎨 Creating tailwind.config.js...
(
echo module.exports = {
echo   content: [
echo     './src/**/*.{js,ts,jsx,tsx}',
echo     './components/**/*.{js,ts,jsx,tsx}',
echo   ],
echo   theme: {
echo     extend: {
echo       colors: {
echo         primary: {
echo           DEFAULT: 'hsl(var(--primary))',
echo           foreground: 'hsl(var(--primary-foreground))',
echo         },
echo         secondary: {
echo           DEFAULT: 'hsl(var(--secondary))',
echo           foreground: 'hsl(var(--secondary-foreground))',
echo         },
echo         muted: {
echo           DEFAULT: 'hsl(var(--muted))',
echo           foreground: 'hsl(var(--muted-foreground))',
echo         },
echo         accent: {
echo           DEFAULT: 'hsl(var(--accent))',
echo           foreground: 'hsl(var(--accent-foreground))',
echo         },
echo         destructive: {
echo           DEFAULT: 'hsl(var(--destructive))',
echo           foreground: 'hsl(var(--destructive-foreground))',
echo         },
echo         border: 'hsl(var(--border))',
echo         input: 'hsl(var(--input))',
echo         ring: 'hsl(var(--ring))',
echo         background: 'hsl(var(--background))',
echo         foreground: 'hsl(var(--foreground))',
echo         card: {
echo           DEFAULT: 'hsl(var(--card))',
echo           foreground: 'hsl(var(--card-foreground))',
echo         },
echo         popover: {
echo           DEFAULT: 'hsl(var(--popover))',
echo           foreground: 'hsl(var(--popover-foreground))',
echo         },
echo       },
echo       borderRadius: {
echo         lg: 'var(--radius)',
echo         md: 'calc(var(--radius) - 2px)',
echo         sm: 'calc(var(--radius) - 4px)',
echo       },
echo     },
echo   },
echo   plugins: [],
echo }
) > "%DEST_DIR%\tailwind.config.js"

REM Create globals.css
echo 🎨 Creating globals.css...
(
echo @tailwind base;
echo @tailwind components;
echo @tailwind utilities;
echo.
echo @layer base {
echo   :root {
echo     --primary: 221.2 83.2%% 53.3%%;
echo     --primary-foreground: 210 40%% 98%%;
echo     --secondary: 210 40%% 96%%;
echo     --secondary-foreground: 222.2 84%% 4.9%%;
echo     --muted: 210 40%% 96%%;
echo     --muted-foreground: 215.4 16.3%% 46.9%%;
echo     --accent: 210 40%% 96%%;
echo     --accent-foreground: 222.2 84%% 4.9%%;
echo     --destructive: 0 84.2%% 60.2%%;
echo     --destructive-foreground: 210 40%% 98%%;
echo     --border: 214.3 31.8%% 91.4%%;
echo     --input: 214.3 31.8%% 91.4%%;
echo     --ring: 221.2 83.2%% 53.3%%;
echo     --background: 0 0%% 100%%;
echo     --foreground: 222.2 84%% 4.9%%;
echo     --card: 0 0%% 100%%;
echo     --card-foreground: 222.2 84%% 4.9%%;
echo     --popover: 0 0%% 100%%;
echo     --popover-foreground: 222.2 84%% 4.9%%;
echo     --radius: 0.5rem;
echo   }
echo.
echo   .dark {
echo     --primary: 210 40%% 98%%;
echo     --primary-foreground: 222.2 84%% 4.9%%;
echo     --secondary: 222.2 84%% 4.9%%;
echo     --secondary-foreground: 210 40%% 98%%;
echo     --muted: 222.2 84%% 4.9%%;
echo     --muted-foreground: 215.4 16.3%% 46.9%%;
echo     --accent: 222.2 84%% 4.9%%;
echo     --accent-foreground: 210 40%% 98%%;
echo     --destructive: 0 62.8%% 30.6%%;
echo     --destructive-foreground: 210 40%% 98%%;
echo     --border: 222.2 84%% 4.9%%;
echo     --input: 222.2 84%% 4.9%%;
echo     --ring: 212.7 26.8%% 83.9%%;
echo     --background: 222.2 84%% 4.9%%;
echo     --foreground: 210 40%% 98%%;
echo     --card: 222.2 84%% 4.9%%;
echo     --card-foreground: 210 40%% 98%%;
echo     --popover: 222.2 84%% 4.9%%;
echo     --popover-foreground: 210 40%% 98%%;
echo   }
echo }
echo.
echo @layer base {
echo   * {
echo     @apply border-border;
echo   }
echo   body {
echo     @apply bg-background text-foreground;
echo   }
echo }
) > "%DEST_DIR%\globals.css"

echo.
echo 🎉 Successfully copied components to %DEST_DIR%
echo.
echo 📋 Next steps:
echo 1. cd %DEST_DIR%
echo 2. npm install
echo 3. Copy the components to your project
echo 4. Import and use as needed
echo.
echo 📖 See README.md for detailed usage instructions.
echo.
echo 🚀 Happy coding!
pause
