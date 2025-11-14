/**
 * Layout Code Generator Component
 * 
 * Generate detailed code examples for layouts
 */

'use client';

import React, { useState } from 'react';
import { Code, Copy, Check, FileCode, Download } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export const LayoutCodeGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [isOpen, setIsOpen] = useState(false);
  const [codeType, setCodeType] = useState<'react' | 'nextjs' | 'typescript'>('nextjs');
  const [copied, setCopied] = useState(false);

  if (!config?.variant) return null;

  const generateCode = () => {
    const variant = config.variant;
    const layoutName = variant.charAt(0).toUpperCase() + variant.slice(1).replace(/-([a-z])/g, (g: string) => g[1]?.toUpperCase() || '') + 'Layout';
    const importPath = `@/layouts/${variant}`;
    
    const sidebarItems = `const sidebarItems = [
  { id: '1', label: 'Dashboard', icon: Home, href: '/dashboard', active: true },
  { id: '2', label: 'Analytics', icon: BarChart3, href: '/analytics' },
  { id: '3', label: 'Settings', icon: Settings, href: '/settings' },
];`;

    if (codeType === 'nextjs') {
      return `'use client';

import { ${layoutName} } from '${importPath}';
import { Home, BarChart3, Settings } from 'lucide-react';

${sidebarItems}

export default function Page() {
  return (
    <${layoutName}
      sidebarItems={sidebarItems}
      headerTitle="My Application"
      headerLogo={
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-md bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
            A
          </div>
        </div>
      }
    >
      {/* Your page content here */}
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Welcome</h1>
        <p>Your content goes here</p>
      </div>
    </${layoutName}>
  );
}`;
    }

    if (codeType === 'react') {
      return `import React from 'react';
import { ${layoutName} } from '${importPath}';
import { Home, BarChart3, Settings } from 'lucide-react';

${sidebarItems}

function App() {
  return (
    <${layoutName}
      sidebarItems={sidebarItems}
      headerTitle="My Application"
      headerLogo={
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-md bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
            A
          </div>
        </div>
      }
    >
      {/* Your page content here */}
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Welcome</h1>
        <p>Your content goes here</p>
      </div>
    </${layoutName}>
  );
}

export default App;`;
    }

    // TypeScript definitions
    return `import React from 'react';
import { ${layoutName}Props } from '${importPath}';
import { Home, BarChart3, Settings } from 'lucide-react';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType;
  href: string;
  active?: boolean;
}

const sidebarItems: SidebarItem[] = [
  { id: '1', label: 'Dashboard', icon: Home, href: '/dashboard', active: true },
  { id: '2', label: 'Analytics', icon: BarChart3, href: '/analytics' },
  { id: '3', label: 'Settings', icon: Settings, href: '/settings' },
];

const App: React.FC = () => {
  const props: ${layoutName}Props = {
    sidebarItems,
    headerTitle: 'My Application',
    headerLogo: (
      <div className="flex items-center space-x-2">
        <div className="h-8 w-8 rounded-md bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
          A
        </div>
      </div>
    ),
  };

  return (
    <${layoutName} {...props}>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Welcome</h1>
        <p>Your content goes here</p>
      </div>
    </${layoutName}>
  );
};

export default App;`;
  };

  const copyCode = async () => {
    const code = generateCode();
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCode = () => {
    const code = generateCode();
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `layout-${config.variant}-${codeType}.${codeType === 'typescript' ? 'tsx' : 'tsx'}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          'fixed bottom-56 right-4 z-50 p-3 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700',
          'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors',
          className
        )}
        title="Code Generator"
      >
        <FileCode className="h-5 w-5" />
      </button>
    );
  }

  const code = generateCode();

  return (
    <div className={cn('fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4', className)}>
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <FileCode className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Code Generator
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={codeType}
              onChange={(e) => setCodeType(e.target.value as 'react' | 'nextjs' | 'typescript')}
              className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="nextjs">Next.js</option>
              <option value="react">React</option>
              <option value="typescript">TypeScript</option>
            </select>
            <button
              onClick={copyCode}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors',
                'bg-blue-600 text-white hover:bg-blue-700'
              )}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy
                </>
              )}
            </button>
            <button
              onClick={downloadCode}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors',
                'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              )}
            >
              <Download className="h-4 w-4" />
              Download
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              ×
            </button>
          </div>
        </div>

        {/* Code Preview */}
        <div className="flex-1 overflow-auto p-4">
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm font-mono">
            <code>{code}</code>
          </pre>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
          <p>Generated code for <strong>{config.variant}</strong> layout. Customize as needed for your project.</p>
        </div>
      </div>
    </div>
  );
};

