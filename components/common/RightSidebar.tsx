/**
 * Generic Right Sidebar Component
 *
 * Reusable sidebar with full-screen toggle, animations, and backdrop
 * Can be used throughout the application for any detail view
 */

'use client';

import React, { useState } from 'react';
import { X, Maximize2, Minimize2 } from 'lucide-react';
import { Button } from './Button';

interface RightSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  defaultFullScreen?: boolean;
  width?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showFullScreenToggle?: boolean;
}

export default function RightSidebar({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  defaultFullScreen = false,
  width = 'lg',
  showFullScreenToggle = true,
}: RightSidebarProps) {
  const [isFullScreen, setIsFullScreen] = useState(defaultFullScreen);

  if (!isOpen) return null;

  // Width classes
  const widthClasses = {
    sm: 'w-full md:w-[400px]',
    md: 'w-full md:w-[500px]',
    lg: 'w-full md:w-[600px] lg:w-[800px]',
    xl: 'w-full md:w-[700px] lg:w-[900px] xl:w-[1000px]',
    full: 'w-full',
  };

  const sidebarWidth = isFullScreen ? 'w-full' : widthClasses[width];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-fade-in"
        onClick={onClose}
      />

      {/* Right Sidebar Panel */}
      <div
        className={`fixed right-0 top-0 bottom-0 ${sidebarWidth} bg-background shadow-2xl z-50 overflow-y-auto animate-slide-in-right transition-all duration-300`}
      >
        {/* Header */}
        <div className="sticky top-0 bg-background border-b px-6 py-4 flex items-center justify-between z-10 shadow-sm">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {icon && <div className="flex-shrink-0">{icon}</div>}
            <div className="flex-1 min-w-0">
              {title && <h2 className="text-xl font-bold truncate">{title}</h2>}
              {subtitle && (
                <p className="text-sm text-muted-foreground truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {showFullScreenToggle && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsFullScreen(!isFullScreen)}
                className="hover:bg-muted"
                title={isFullScreen ? 'Exit Full Screen' : 'Enter Full Screen'}
              >
                {isFullScreen ? (
                  <Minimize2 className="h-5 w-5" />
                ) : (
                  <Maximize2 className="h-5 w-5" />
                )}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="hover:bg-muted"
              title="Close"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="sticky bottom-0 bg-background border-t px-6 py-4 shadow-sm">
            {footer}
          </div>
        )}
      </div>
    </>
  );
}

// Keyboard support hook (optional enhancement)
export function useRightSidebar(defaultOpen = false) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const open = () => setIsOpen(true);
  const close = () => setIsOpen(false);
  const toggle = () => setIsOpen((prev) => !prev);

  // ESC key support
  React.useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        close();
      }
    };

    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  return { isOpen, open, close, toggle };
}
