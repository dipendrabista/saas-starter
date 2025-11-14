/**
 * Custom CSS Editor Component
 * 
 * Live CSS editor with preview
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Code, X, Play, RotateCcw } from 'lucide-react';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export const CustomCSSEditor: React.FC<{ className?: string }> = ({ className }) => {
  const { colors } = useColorScheme();
  const [isOpen, setIsOpen] = useState(false);
  const [css, setCss] = useState('');
  const [styleId] = useState(`custom-css-${Date.now()}`);

  useEffect(() => {
    if (!css.trim()) return;

    let styleElement = document.getElementById(styleId);
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = styleId;
      document.head.appendChild(styleElement);
    }
    styleElement.textContent = css;

    return () => {
      const element = document.getElementById(styleId);
      if (element) {
        element.remove();
      }
    };
  }, [css, styleId]);

  const reset = () => {
    setCss('');
    const element = document.getElementById(styleId);
    if (element) {
      element.remove();
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          'fixed bottom-20 left-4 z-50 p-3 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700',
          'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors',
          className
        )}
        title="Custom CSS Editor"
      >
        <Code className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className={cn('fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4', className)}>
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Code className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Custom CSS Editor
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={reset}
              className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              title="Reset CSS"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Editor */}
        <div className="flex-1 p-4 overflow-hidden">
          <textarea
            value={css}
            onChange={(e) => setCss(e.target.value)}
            placeholder="/* Enter your custom CSS here */&#10;.custom-class {&#10;  color: blue;&#10;}"
            className={cn(
              'w-full h-full p-4 font-mono text-sm',
              'bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg',
              'text-gray-900 dark:text-gray-100',
              'focus:outline-none focus:ring-2 focus:ring-blue-500',
              'resize-none'
            )}
            spellCheck={false}
          />
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
          <p>CSS is applied live. Changes are temporary and will be lost on page refresh.</p>
        </div>
      </div>
    </div>
  );
};

