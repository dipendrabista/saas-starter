/**
 * Keyboard Shortcuts Help Modal
 * 
 * Shows available keyboard shortcuts to users
 */

'use client';

import * as React from 'react';
import { X, Command, Keyboard } from 'lucide-react';
import { Button } from './Button';

interface ShortcutGroup {
  title: string;
  shortcuts: Array<{
    keys: string[];
    description: string;
  }>;
}

const shortcutGroups: ShortcutGroup[] = [
  {
    title: 'Navigation',
    shortcuts: [
      { keys: ['H'], description: 'Go to home' },
      { keys: ['D'], description: 'Go to dashboard' },
      { keys: ['P'], description: 'Go to profile' },
      { keys: ['S'], description: 'Go to settings' },
    ],
  },
  {
    title: 'Search & Actions',
    shortcuts: [
      { keys: ['Ctrl', 'K'], description: 'Open search' },
      { keys: ['/'], description: 'Focus search' },
      { keys: ['Ctrl', 'B'], description: 'Toggle sidebar' },
    ],
  },
  {
    title: 'General',
    shortcuts: [
      { keys: ['?'], description: 'Show this help' },
      { keys: ['Esc'], description: 'Close modal/dropdown' },
    ],
  },
];

export function KeyboardShortcutsModal() {
  const [isOpen, setIsOpen] = React.useState(false);

  React.useEffect(() => {
    const handleShowShortcuts = () => setIsOpen(true);
    const handleCloseAll = () => setIsOpen(false);

    window.addEventListener('show-shortcuts', handleShowShortcuts);
    window.addEventListener('close-all', handleCloseAll);

    return () => {
      window.removeEventListener('show-shortcuts', handleShowShortcuts);
      window.removeEventListener('close-all', handleCloseAll);
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-2xl mx-4 bg-background dark:bg-card rounded-lg shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Keyboard className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground dark:text-white">
                Keyboard Shortcuts
              </h2>
              <p className="text-sm text-muted-foreground dark:text-gray-400">
                Quick access to common actions
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(false)}
            className="text-muted-foreground hover:text-foreground dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-96 overflow-y-auto">
          {shortcutGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-semibold text-foreground dark:text-gray-300 mb-3">
                {group.title}
              </h3>
              <div className="space-y-2">
                {group.shortcuts.map((shortcut, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-muted dark:hover:bg-gray-700/50"
                  >
                    <span className="text-sm text-muted-foreground dark:text-gray-300">
                      {shortcut.description}
                    </span>
                    <div className="flex items-center gap-1">
                      {shortcut.keys.map((key, keyIndex) => (
                        <React.Fragment key={keyIndex}>
                          {keyIndex > 0 && (
                            <span className="text-gray-400 mx-1">+</span>
                          )}
                          <kbd className="px-2 py-1 text-xs font-semibold text-foreground bg-muted border border-border rounded dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600">
                            {key === 'Ctrl' && (
                              <Command className="inline h-3 w-3 mr-1" />
                            )}
                            {key}
                          </kbd>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-muted dark:bg-card/50 rounded-b-lg border-t dark:border-gray-700">
          <p className="text-xs text-muted-foreground dark:text-gray-400">
            Press{' '}
            <kbd className="px-1.5 py-0.5 text-xs font-semibold text-foreground bg-muted border border-border rounded dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600">
              ?
            </kbd>{' '}
            to show this help again
          </p>
        </div>
      </div>
    </div>
  );
}

