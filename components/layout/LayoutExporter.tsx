/**
 * Layout Exporter Component
 * 
 * Export configuration, code, and screenshots
 */

'use client';

import React, { useState } from 'react';
import { Download, Copy, Share2, FileCode, FileJson, Image, Code, Check } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
// Dynamic import for html2canvas (optional dependency)
let html2canvas: any = null;
try {
  html2canvas = require('html2canvas');
} catch (e) {
  // html2canvas not installed
}

export const LayoutExporter: React.FC<{ className?: string }> = ({ className }) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [exporting, setExporting] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  if (!config) return null;

  const exportConfig = () => {
    const configJson = JSON.stringify(config, null, 2);
    const blob = new Blob([configJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `layout-config-${config.variant}-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copyConfig = async () => {
    const configJson = JSON.stringify(config, null, 2);
    await navigator.clipboard.writeText(configJson);
    setCopied('config');
    setTimeout(() => setCopied(null), 2000);
  };

  const shareUrl = () => {
    const encoded = btoa(JSON.stringify(config));
    const url = `${window.location.origin}${window.location.pathname}?config=${encoded}`;
    navigator.clipboard.writeText(url);
    setCopied('url');
    setTimeout(() => setCopied(null), 2000);
  };

  const exportScreenshot = async (format: 'png' | 'pdf') => {
    if (!html2canvas) {
      alert('html2canvas is not installed. Please install: npm install html2canvas');
      return;
    }

    setExporting(format);
    try {
      const element = document.querySelector('[data-layout-container]') as HTMLElement;
      if (!element) {
        throw new Error('Layout container not found');
      }

      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true,
      });

      if (format === 'png') {
        const imgData = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = imgData;
        link.download = `layout-${config.variant}-${Date.now()}.png`;
        link.click();
      } else {
        // PDF export would require jsPDF library
        alert('PDF export requires jsPDF library. Please install: npm install jspdf');
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export screenshot. Please install html2canvas: npm install html2canvas');
    } finally {
      setExporting(null);
    }
  };

  const generateCode = () => {
    if (!config?.variant) return;
    
    const variant: string = config.variant;
    const layoutName = variant.charAt(0).toUpperCase() + variant.slice(1).replace(/-([a-z])/g, (g: string) => g[1]?.toUpperCase() || '') + 'Layout';
    
    const code = `import { ${layoutName} } from '@/layouts/${variant}';

export default function Page() {
  return (
    <${layoutName}
      sidebarItems={sidebarItems}
      headerTitle="${variant}"
    >
      {/* Your content here */}
    </${layoutName}>
  );
}`;
    
    navigator.clipboard.writeText(code);
    setCopied('code');
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={exportConfig}
          className={cn(
            'flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition-colors',
            'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700',
            'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
          )}
        >
          <FileJson className="h-4 w-4" />
          Export JSON
        </button>

        <button
          onClick={copyConfig}
          className={cn(
            'flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition-colors',
            'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700',
            'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
          )}
        >
          {copied === 'config' ? (
            <>
              <Check className="h-4 w-4 text-green-600" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy Config
            </>
          )}
        </button>

        <button
          onClick={shareUrl}
          className={cn(
            'flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition-colors',
            'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700',
            'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
          )}
        >
          {copied === 'url' ? (
            <>
              <Check className="h-4 w-4 text-green-600" />
              URL Copied!
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" />
              Share URL
            </>
          )}
        </button>

        <button
          onClick={() => exportScreenshot('png')}
          disabled={exporting === 'png'}
          className={cn(
            'flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition-colors',
            'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700',
            'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700',
            exporting === 'png' && 'opacity-50 cursor-not-allowed'
          )}
        >
          <Image className="h-4 w-4" />
          {exporting === 'png' ? 'Exporting...' : 'Screenshot'}
        </button>

        <button
          onClick={generateCode}
          className={cn(
            'flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition-colors',
            'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700',
            'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
          )}
        >
          {copied === 'code' ? (
            <>
              <Check className="h-4 w-4 text-green-600" />
              Code Copied!
            </>
          ) : (
            <>
              <Code className="h-4 w-4" />
              Copy Code
            </>
          )}
        </button>
      </div>
    </div>
  );
};

