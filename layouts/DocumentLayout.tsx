/**
 * Document Layout
 * 
 * Document editor layout (Google Docs style)
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppFooter, AppSidebar } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, List, Image as ImageIcon, Link2 } from 'lucide-react';

export interface DocumentLayoutProps {
  children?: React.ReactNode;
  headerTitle?: string;
  actions?: React.ReactNode;
  sidebarItems?: any[];
}

export const DocumentLayout: React.FC<DocumentLayoutProps> = ({
  children,
  headerTitle,
  actions,
  sidebarItems = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Main Sidebar */}
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'Documents' }}
          variant={config.sidebar.mini ? 'mini' : config.sidebar.collapsed ? 'mini' : 'default'}
        />
      )}
      
      <div className="flex flex-col flex-1 overflow-hidden">
      {config.header.enabled && (
        <div className={cn(
          "bg-white dark:bg-gray-900",
          `border-b ${colors.border} dark:${colors.borderDark}`
        )}>
          <AppHeader title={headerTitle || 'Document'} actions={actions} />
          
          {/* Toolbar */}
          <div className={cn(
            "px-4 py-2 border-t border-gray-200 dark:border-gray-800",
            "flex items-center space-x-2 overflow-x-auto"
          )}>
            <div className="flex items-center space-x-1 border-r border-gray-300 dark:border-gray-700 pr-3 mr-3">
              <button className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800" title="Bold">
                <Bold className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              </button>
              <button className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800" title="Italic">
                <Italic className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              </button>
              <button className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800" title="Underline">
                <Underline className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            
            <div className="flex items-center space-x-1 border-r border-gray-300 dark:border-gray-700 pr-3 mr-3">
              <button className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800" title="Align Left">
                <AlignLeft className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              </button>
              <button className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800" title="Align Center">
                <AlignCenter className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              </button>
              <button className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800" title="Align Right">
                <AlignRight className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            
            <div className="flex items-center space-x-1 border-r border-gray-300 dark:border-gray-700 pr-3 mr-3">
              <button className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800" title="Bullet List">
                <List className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              </button>
              <button className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800" title="Insert Image">
                <ImageIcon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              </button>
              <button className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800" title="Insert Link">
                <Link2 className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
          </div>
        </div>
      )}
      
      <main className={cn(
        'flex-1 overflow-y-auto bg-gray-100 dark:bg-gray-900',
        config.content.padding === 'sm' && 'p-2 sm:p-3',
        config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
        config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
      )}>
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-950 shadow-lg min-h-[800px] p-8 sm:p-12 md:p-16 rounded-lg">
            {children || (
              <div className="space-y-6">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                  Document Title
                </h1>
                <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                  Start writing your document here. This layout is perfect for document editing, note-taking, and content creation.
                </p>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  You can format text, add images, create lists, and organize your content with ease. The toolbar provides quick access to common formatting options.
                </p>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-8">
                  Section Heading
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  This layout mimics popular document editors like Google Docs, Notion, and Microsoft Word. It provides a clean, focused writing experience.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
      {config.footer.enabled && <AppFooter />}
      </div>
    </div>
  );
};

export default DocumentLayout;

