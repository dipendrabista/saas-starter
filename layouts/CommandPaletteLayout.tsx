/**
 * Command Palette Layout
 * 
 * Command-palette focused layout
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppSidebar, AppHeader, AppFooter } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Command, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CommandPaletteLayoutProps {
  children: React.ReactNode;
  sidebarItems?: any[];
  headerTitle?: string;
  actions?: React.ReactNode;
  commands?: Array<{
    id: string;
    label: string;
    icon?: React.ReactNode;
    action: () => void;
    keywords?: string[];
  }>;
}

export const CommandPaletteLayout: React.FC<CommandPaletteLayoutProps> = ({
  children,
  sidebarItems = [],
  headerTitle,
  actions,
  commands = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [showPalette, setShowPalette] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Keyboard shortcut: Cmd+K or Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowPalette(true);
      }
      if (e.key === 'Escape') {
        setShowPalette(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredCommands = commands.filter(cmd =>
    cmd.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cmd.keywords?.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleCommand = (command: typeof commands[0]) => {
    command.action();
    setShowPalette(false);
    setSearchQuery('');
  };

  useEffect(() => {
    if (showPalette) {
      setSelectedIndex(0);
    }
  }, [searchQuery, showPalette]);

  useEffect(() => {
    if (!showPalette) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < filteredCommands.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : 0);
      } else if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
        e.preventDefault();
        const command = filteredCommands[selectedIndex];
        command.action();
        setShowPalette(false);
        setSearchQuery('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPalette, filteredCommands, selectedIndex]);

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-gray-50 via-slate-50 to-zinc-50 dark:from-gray-950 dark:via-slate-950 dark:to-zinc-950">
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'Command', logo: '⌘' }}
        />
      )}
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto">
        {config.header.enabled && (
          <div className={cn(
            `border-b-2 ${colors.border} dark:${colors.borderDark}`
          )}>
            <AppHeader
              title={headerTitle || 'Command Palette'}
              actions={
              <>
                {actions}
                <button
                  onClick={() => setShowPalette(true)}
                  className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
                  title="Open command palette (Cmd+K)"
                >
                  <Command className="h-5 w-5" />
                </button>
              </>
            }
            />
          </div>
        )}
        <main className={cn(
          'flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950',
          config.content.padding === 'sm' && 'p-2 sm:p-3',
          config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
          config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
        )}>
          {children}
        </main>
        {config.footer.enabled && <AppFooter />}
      </div>

      {/* Command Palette Modal */}
      {showPalette && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-[20vh]"
          onClick={() => setShowPalette(false)}
        >
          <div
            className={cn(
              "w-full max-w-2xl mx-4 bg-white dark:bg-gray-900 rounded-lg shadow-xl",
              `border ${colors.border} dark:${colors.borderDark}`
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={cn(
              "flex items-center px-4",
              `border-b ${colors.border} dark:${colors.borderDark}`
            )}>
              <Search className="h-5 w-5 text-gray-400 mr-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type a command or search..."
                className="flex-1 py-4 bg-transparent border-0 focus:outline-none text-gray-900 dark:text-gray-100"
                autoFocus
              />
              <button
                onClick={() => setShowPalette(false)}
                className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-2">
              {filteredCommands.length > 0 ? (
                filteredCommands.map((command, index) => (
                  <button
                    key={command.id}
                    onClick={() => handleCommand(command)}
                    className={cn(
                      'w-full flex items-center space-x-3 px-4 py-3 rounded-md transition-colors',
                      index === selectedIndex
                        ? colors.active
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    )}
                  >
                    {command.icon && <span>{command.icon}</span>}
                    <span className="flex-1 text-left">{command.label}</span>
                  </button>
                ))
              ) : (
                <div className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                  No commands found
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommandPaletteLayout;

