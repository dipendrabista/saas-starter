/**
 * Keyboard Shortcuts Provider
 * 
 * Wraps the app with global keyboard shortcuts
 */

'use client';

import { useGlobalKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { KeyboardShortcutsModal } from '@/components/common/KeyboardShortcutsModal';

export function KeyboardShortcutsProvider({ children }: { children: React.ReactNode }) {
  // Initialize global keyboard shortcuts
  useGlobalKeyboardShortcuts();

  return (
    <>
      {children}
      <KeyboardShortcutsModal />
    </>
  );
}

