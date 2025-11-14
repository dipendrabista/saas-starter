/**
 * Three Column Layout
 * 
 * Three-column split view layout with resizable panels
 */

'use client';

import React, { useState, useRef } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppFooter, AppSidebar } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { GripVertical } from 'lucide-react';

export interface ThreeColumnLayoutProps {
  children?: React.ReactNode;
  leftColumn?: React.ReactNode;
  middleColumn?: React.ReactNode;
  rightColumn?: React.ReactNode;
  headerTitle?: string;
  headerLogo?: React.ReactNode;
  actions?: React.ReactNode;
  sidebarItems?: any[];
}

export const ThreeColumnLayout: React.FC<ThreeColumnLayoutProps> = ({
  children,
  leftColumn,
  middleColumn,
  rightColumn,
  headerTitle,
  headerLogo,
  actions,
  sidebarItems = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [leftWidth, setLeftWidth] = useState(280);
  const [rightWidth, setRightWidth] = useState(300);
  const [isDragging, setIsDragging] = useState<'left' | 'right' | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);
  const startLeftWidthRef = useRef(0);
  const startRightWidthRef = useRef(0);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleMouseDown = (type: 'left' | 'right', e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(type);
    startXRef.current = e.clientX;
    startLeftWidthRef.current = leftWidth;
    startRightWidthRef.current = rightWidth;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  React.useEffect(() => {
    if (!isDragging) {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      
      const deltaX = e.clientX - startXRef.current;

      if (isDragging === 'left') {
        const newWidth = Math.max(200, Math.min(500, startLeftWidthRef.current + deltaX));
        setLeftWidth(newWidth);
      } else if (isDragging === 'right') {
        const newWidth = Math.max(200, Math.min(500, startRightWidthRef.current - deltaX));
        setRightWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(null);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, leftWidth, rightWidth]);

  // Default content if no columns provided
  const hasColumns = leftColumn || middleColumn || rightColumn;

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Main Sidebar */}
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'Three Column' }}
          variant={config.sidebar.mini ? 'mini' : config.sidebar.collapsed ? 'mini' : 'default'}
        />
      )}
      
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto">
        {config.header.enabled && (
          <div className={cn(
            "bg-white dark:bg-gray-900",
            `border-b ${colors.border} dark:${colors.borderDark}`
          )}>
            <AppHeader title={headerTitle || 'Three Column Layout'} logo={headerLogo} actions={actions} />
          </div>
        )}
        
        <div 
          ref={containerRef}
          className="flex-1 flex overflow-hidden three-column-container"
        >
        {/* Left Column */}
        {leftColumn && (
          <>
            <div
              className={cn(
                "overflow-y-auto bg-white dark:bg-gray-900 flex-shrink-0",
                `border-r ${colors.border} dark:${colors.borderDark}`,
                config.content.padding === 'sm' && 'p-2 sm:p-3',
                config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
                config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
                !config.content.padding && 'p-4'
              )}
              style={!isMobile ? { width: `${leftWidth}px`, minWidth: '200px', maxWidth: '500px' } : { width: '100%' }}
            >
              {leftColumn}
            </div>
            {!isMobile && middleColumn && (
              <div
                onMouseDown={(e) => handleMouseDown('left', e)}
                className={cn(
                  "w-1 bg-gray-200 dark:bg-gray-700 cursor-col-resize flex items-center justify-center group hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex-shrink-0",
                  isDragging === 'left' && "bg-blue-500 dark:bg-blue-600"
                )}
              >
                <GripVertical className="h-4 w-4 text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300" />
              </div>
            )}
          </>
        )}

        {/* Middle Column */}
        {middleColumn && (
          <>
            <div
              className={cn(
                "overflow-y-auto bg-gray-50 dark:bg-gray-950 flex-1 min-w-0",
                leftColumn && `border-r ${colors.border} dark:${colors.borderDark}`,
                config.content.padding === 'sm' && 'p-2 sm:p-3',
                config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
                config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
                !config.content.padding && 'p-4'
              )}
            >
              {middleColumn}
            </div>
            {!isMobile && rightColumn && (
              <div
                onMouseDown={(e) => handleMouseDown('right', e)}
                className={cn(
                  "w-1 bg-gray-200 dark:bg-gray-700 cursor-col-resize flex items-center justify-center group hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex-shrink-0",
                  isDragging === 'right' && "bg-blue-500 dark:bg-blue-600"
                )}
              >
                <GripVertical className="h-4 w-4 text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300" />
              </div>
            )}
          </>
        )}

        {/* Right Column */}
        {rightColumn && (
          <div
            className={cn(
              "overflow-y-auto bg-white dark:bg-gray-900 flex-shrink-0",
              middleColumn && `border-l ${colors.border} dark:${colors.borderDark}`,
              config.content.padding === 'sm' && 'p-2 sm:p-3',
              config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
              config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
              !config.content.padding && 'p-4'
            )}
            style={!isMobile ? { width: `${rightWidth}px`, minWidth: '200px', maxWidth: '500px' } : { width: '100%' }}
          >
            {rightColumn}
          </div>
        )}

        {/* Fallback: If no columns provided, show children */}
        {!hasColumns && (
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

export default ThreeColumnLayout;

