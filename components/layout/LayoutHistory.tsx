/**
 * Layout History Component
 * 
 * Undo/redo functionality for layout changes
 */

'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RotateCcw, RotateCw, History } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { LayoutConfig } from '@/config/layout.config';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export const LayoutHistory: React.FC<{ className?: string }> = ({ className }) => {
  const { config, setConfig } = useLayout();
  const { colors } = useColorScheme();
  const [history, setHistory] = useState<LayoutConfig[]>([config]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [maxHistory, setMaxHistory] = useState(50);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  // Add to history when config changes (but not when loading from history)
  const [isLoadingFromHistory, setIsLoadingFromHistory] = useState(false);
  const prevConfigRef = useRef(config);

  useEffect(() => {
    if (isLoadingFromHistory) {
      setIsLoadingFromHistory(false);
      prevConfigRef.current = config;
      return;
    }

    // Only add to history if config actually changed
    const configChanged = 
      prevConfigRef.current.variant !== config.variant ||
      prevConfigRef.current.sidebar.enabled !== config.sidebar.enabled ||
      prevConfigRef.current.sidebar.collapsed !== config.sidebar.collapsed ||
      prevConfigRef.current.sidebar.mini !== config.sidebar.mini ||
      prevConfigRef.current.footer.enabled !== config.footer.enabled ||
      prevConfigRef.current.theme.mode !== config.theme.mode ||
      prevConfigRef.current.theme.colorScheme !== config.theme.colorScheme;

    if (!configChanged) {
      return;
    }

    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ ...config });
    
    if (newHistory.length > maxHistory) {
      newHistory.shift();
      setHistoryIndex(newHistory.length - 1);
    } else {
      setHistoryIndex(newHistory.length - 1);
    }
    
    setHistory(newHistory);
    prevConfigRef.current = config;
  }, [config, historyIndex, maxHistory]);

  const undo = useCallback(() => {
    if (canUndo) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setIsLoadingFromHistory(true);
      setConfig(history[newIndex]);
    }
  }, [canUndo, historyIndex, history, setConfig]);

  const redo = useCallback(() => {
    if (canRedo) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setIsLoadingFromHistory(true);
      setConfig(history[newIndex]);
    }
  }, [canRedo, historyIndex, history, setConfig]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      if ((e.metaKey || e.ctrlKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <button
        onClick={undo}
        disabled={!canUndo}
        className={cn(
          'p-2 rounded-lg transition-colors',
          'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100',
          'hover:bg-gray-100 dark:hover:bg-gray-800',
          !canUndo && 'opacity-50 cursor-not-allowed'
        )}
        title="Undo (Ctrl+Z)"
      >
        <RotateCcw className="h-4 w-4" />
      </button>
      <button
        onClick={redo}
        disabled={!canRedo}
        className={cn(
          'p-2 rounded-lg transition-colors',
          'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100',
          'hover:bg-gray-100 dark:hover:bg-gray-800',
          !canRedo && 'opacity-50 cursor-not-allowed'
        )}
        title="Redo (Ctrl+Y)"
      >
        <RotateCw className="h-4 w-4" />
      </button>
      <div className="text-xs text-gray-500 dark:text-gray-400 px-2">
        {historyIndex + 1} / {history.length}
      </div>
    </div>
  );
};

