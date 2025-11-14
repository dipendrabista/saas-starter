/**
 * Keyboard Shortcuts Component
 * 
 * Display and manage keyboard shortcuts
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

interface Shortcut {
  key: string;
  label: string;
  description: string;
  category: string;
}

const shortcuts: Shortcut[] = [
  { key: '⌘ / Ctrl + K', label: 'Command Palette', description: 'Open command palette', category: 'Navigation' },
  { key: '⌘ / Ctrl + B', label: 'Toggle Sidebar', description: 'Show/hide sidebar', category: 'Navigation' },
  { key: '⌘ / Ctrl + M', label: 'Toggle Mini Sidebar', description: 'Switch sidebar mode', category: 'Navigation' },
  { key: '⌘ / Ctrl + F', label: 'Toggle Footer', description: 'Show/hide footer', category: 'Navigation' },
  { key: '⌘ / Ctrl + D', label: 'Toggle Dark Mode', description: 'Switch theme', category: 'Theme' },
  { key: '⌘ / Ctrl + Shift + L', label: 'Next Layout', description: 'Switch to next layout', category: 'Layout' },
  { key: '⌘ / Ctrl + Shift + H', label: 'Previous Layout', description: 'Switch to previous layout', category: 'Layout' },
  { key: '⌘ / Ctrl + S', label: 'Save Preset', description: 'Save current configuration', category: 'Actions' },
  { key: '⌘ / Ctrl + E', label: 'Export Config', description: 'Export configuration JSON', category: 'Actions' },
  { key: '⌘ / Ctrl + Shift + E', label: 'Export Screenshot', description: 'Download screenshot', category: 'Actions' },
  { key: '?', label: 'Show Shortcuts', description: 'Display this help', category: 'Help' },
  { key: 'Esc', label: 'Close Dialogs', description: 'Close open modals', category: 'Navigation' },
];

export const KeyboardShortcuts: React.FC<{ className?: string }> = ({ className }) => {
  const { colors } = useColorScheme();
  const [isOpen, setIsOpen] = useState(false);
  const { toggleSidebar, toggleSidebarMini, toggleFooter, setTheme } = useLayout();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Command/Ctrl + K for shortcuts
      if ((e.metaKey || e.ctrlKey) && e.key === 'k' && !e.shiftKey) {
        e.preventDefault();
        setIsOpen(true);
      }

      // ? for shortcuts
      if (e.key === '?' && !e.metaKey && !e.ctrlKey) {
        setIsOpen(true);
      }

      // Command/Ctrl + B for sidebar
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault();
        toggleSidebar();
      }

      // Command/Ctrl + M for mini sidebar
      if ((e.metaKey || e.ctrlKey) && e.key === 'm') {
        e.preventDefault();
        toggleSidebarMini();
      }

      // Command/Ctrl + F for footer
      if ((e.metaKey || e.ctrlKey) && e.key === 'f') {
        e.preventDefault();
        toggleFooter();
      }

      // Command/Ctrl + D for dark mode
      if ((e.metaKey || e.ctrlKey) && e.key === 'd') {
        e.preventDefault();
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
      }

      // Escape to close
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, toggleSidebar, toggleSidebarMini, toggleFooter, setTheme]);

  const categories = Array.from(new Set(shortcuts.map(s => s.category)));

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          'fixed bottom-4 left-4 z-50 p-3 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700',
          'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors',
          className
        )}
        title="Keyboard Shortcuts (?)"
      >
        <Keyboard className="h-5 w-5" />
      </button>
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={() => setIsOpen(false)}
      >
        {/* Modal */}
        <div
          className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <Keyboard className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Keyboard Shortcuts
              </h2>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="overflow-y-auto p-4">
            {categories.map((category) => (
              <div key={category} className="mb-6 last:mb-0">
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  {category}
                </h3>
                <div className="space-y-2">
                  {shortcuts
                    .filter(s => s.category === category)
                    .map((shortcut) => (
                      <div
                        key={shortcut.key}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {shortcut.label}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {shortcut.description}
                          </p>
                        </div>
                        <kbd className="px-2.5 py-1 text-xs font-mono bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded text-gray-700 dark:text-gray-300">
                          {shortcut.key}
                        </kbd>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400 text-center">
            Press <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded">Esc</kbd> to close
          </div>
        </div>
      </div>
    </>
  );
};

