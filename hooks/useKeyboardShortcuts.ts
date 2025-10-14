/**
 * Keyboard Shortcuts Hook
 * 
 * Global keyboard shortcuts for better UX
 */

'use client';

import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  callback: () => void;
  description: string;
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[] = []) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      for (const shortcut of shortcuts) {
        const ctrlMatch = shortcut.ctrl ? (event.ctrlKey || event.metaKey) : true;
        const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey;
        const altMatch = shortcut.alt ? event.altKey : !event.altKey;
        const metaMatch = shortcut.meta ? event.metaKey : true;

        if (
          event.key.toLowerCase() === shortcut.key.toLowerCase() &&
          ctrlMatch &&
          shiftMatch &&
          altMatch &&
          metaMatch
        ) {
          // Don't trigger if user is typing in an input
          const target = event.target as HTMLElement;
          if (
            target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable
          ) {
            continue;
          }

          event.preventDefault();
          shortcut.callback();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
}

// Global keyboard shortcuts hook
export function useGlobalKeyboardShortcuts() {
  const router = useRouter();

  const shortcuts: KeyboardShortcut[] = [
    {
      key: 'k',
      ctrl: true,
      description: 'Open search',
      callback: () => {
        // Trigger search modal/input focus
        const searchInput = document.querySelector<HTMLInputElement>('[data-search-input]');
        if (searchInput) {
          searchInput.focus();
        } else {
          // Dispatch custom event for search modal
          window.dispatchEvent(new CustomEvent('open-search'));
        }
      },
    },
    {
      key: 'b',
      ctrl: true,
      description: 'Toggle sidebar',
      callback: () => {
        window.dispatchEvent(new CustomEvent('toggle-sidebar'));
      },
    },
    {
      key: '/',
      description: 'Focus search',
      callback: () => {
        const searchInput = document.querySelector<HTMLInputElement>('[data-search-input]');
        if (searchInput) {
          searchInput.focus();
        }
      },
    },
    {
      key: 'h',
      description: 'Go to home',
      callback: () => {
        router.push('/');
      },
    },
    {
      key: 'd',
      description: 'Go to dashboard',
      callback: () => {
        router.push('/dashboard');
      },
    },
    {
      key: 'p',
      description: 'Go to profile',
      callback: () => {
        router.push('/profile');
      },
    },
    {
      key: 's',
      description: 'Go to settings',
      callback: () => {
        router.push('/settings');
      },
    },
    {
      key: '?',
      shift: true,
      description: 'Show keyboard shortcuts',
      callback: () => {
        window.dispatchEvent(new CustomEvent('show-shortcuts'));
      },
    },
    {
      key: 'Escape',
      description: 'Close modal/dropdown',
      callback: () => {
        window.dispatchEvent(new CustomEvent('close-all'));
      },
    },
  ];

  useKeyboardShortcuts(shortcuts);

  return shortcuts;
}

// Hook for page-specific shortcuts
export function usePageShortcuts(pageShortcuts: KeyboardShortcut[]) {
  useKeyboardShortcuts(pageShortcuts);
}

