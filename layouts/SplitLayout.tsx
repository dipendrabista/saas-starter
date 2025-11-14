/**
 * Split Layout
 * 
 * Two-column split panel layout
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppFooter, AppSidebar } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { GripVertical } from 'lucide-react';

export interface SplitLayoutProps {
  children: React.ReactNode;
  leftPanel?: React.ReactNode;
  rightPanel?: React.ReactNode;
  headerTitle?: string;
  headerLogo?: React.ReactNode;
  defaultSplit?: number; // 0-100 percentage
  actions?: React.ReactNode;
  sidebarItems?: any[];
}

export const SplitLayout: React.FC<SplitLayoutProps> = ({
  children,
  leftPanel,
  rightPanel,
  headerTitle,
  headerLogo,
  defaultSplit = 50,
  actions,
  sidebarItems = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [split, setSplit] = useState(defaultSplit);
  const [isDragging, setIsDragging] = useState(false);
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleMouseDown = () => {
    setIsDragging(true);
  };

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const container = document.querySelector('.split-container');
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const newSplit = ((e.clientX - rect.left) / rect.width) * 100;
      setSplit(Math.max(20, Math.min(80, newSplit)));
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Main Sidebar */}
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'Split View' }}
          variant={config.sidebar.mini ? 'mini' : config.sidebar.collapsed ? 'mini' : 'default'}
        />
      )}
      
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto">
        {config.header.enabled && <AppHeader title={headerTitle} logo={headerLogo} actions={actions} />}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden split-container">
        {leftPanel && (
          <div
            className={cn(
              "overflow-y-auto bg-white dark:bg-gray-900 w-full lg:w-auto",
              `border-r ${colors.border} dark:${colors.borderDark}`
            )}
            style={!isMobile ? { width: `${split}%` } : undefined}
          >
            {leftPanel}
          </div>
        )}
        {leftPanel && rightPanel && !isMobile && (
          <div
            onMouseDown={handleMouseDown}
            className={`hidden lg:flex w-1 bg-gray-200 dark:bg-gray-800 ${colors.hover} cursor-col-resize items-center justify-center group`}
          >
            <GripVertical className="h-4 w-4 text-gray-400 group-hover:text-white" />
          </div>
        )}
        {rightPanel && (
          <div
            className="flex-1 overflow-y-auto bg-white dark:bg-gray-900 w-full lg:w-auto"
            style={!isMobile && leftPanel ? { width: `${100 - split}%` } : undefined}
          >
            {rightPanel}
          </div>
        )}
        {!leftPanel && !rightPanel && (
          <main className={cn(
            'flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950',
            config.content.padding === 'sm' && 'p-2 sm:p-3',
            config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
            config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
          )}>
            {children}
          </main>
        )}
        </div>
        {config.footer.enabled && <AppFooter />}
      </div>
    </div>
  );
};

export default SplitLayout;

