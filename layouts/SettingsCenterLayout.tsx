/**
 * Settings Center Layout
 * 
 * Modern settings interface with categories, search, and organized sections
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppSidebar, AppHeader, AppFooter, PageHeader } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { Search, ChevronRight } from 'lucide-react';

export interface SettingsCenterLayoutProps {
  children?: React.ReactNode;
  sidebarItems?: any[];
  headerTitle?: string;
  headerLogo?: React.ReactNode;
  pageTitle?: string;
  pageDescription?: string;
  breadcrumbs?: Array<{ label: string; href?: string; icon?: React.ReactNode }>;
  actions?: React.ReactNode;
  categories?: Array<{
    id: string;
    label: string;
    icon?: React.ReactNode;
    count?: number;
    sections?: Array<{
      id: string;
      label: string;
      description?: string;
      items?: Array<{
        id: string;
        label: string;
        description?: string;
        value?: React.ReactNode;
        action?: React.ReactNode;
      }>;
    }>;
  }>;
  activeCategory?: string;
  onCategoryChange?: (categoryId: string) => void;
}

export const SettingsCenterLayout: React.FC<SettingsCenterLayoutProps> = ({
  children,
  sidebarItems = [],
  headerTitle,
  headerLogo,
  pageTitle,
  pageDescription,
  breadcrumbs,
  actions,
  categories = [],
  activeCategory,
  onCategoryChange,
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(activeCategory || categories[0]?.id || '');

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    onCategoryChange?.(categoryId);
  };

  const currentCategory = categories.find(cat => cat.id === selectedCategory) || categories[0];

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'Settings' }}
        />
      )}
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto">
        {config.header.enabled && (
          <AppHeader 
            title={headerTitle || 'Settings'} 
            logo={headerLogo}
            actions={actions}
          />
        )}
        <main className={cn(
          'flex-1 overflow-hidden bg-gray-50 dark:bg-gray-950',
        )}>
          <div className="flex h-full">
            {/* Settings Sidebar */}
            <div className={cn(
              "w-64 bg-white dark:bg-gray-900 border-r flex flex-col flex-shrink-0 overflow-hidden",
              `border-r ${colors.border} dark:${colors.borderDark}`
            )}>
              <div className={cn(
                "p-4 border-b",
                `border-b ${colors.border} dark:${colors.borderDark}`
              )}>
                {pageTitle && (
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">{pageTitle}</h2>
                )}
                {pageDescription && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">{pageDescription}</p>
                )}
              </div>
              
              {/* Search */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search settings..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                  />
                </div>
              </div>

              {/* Categories */}
              <div className="flex-1 overflow-y-auto">
                <nav className="p-2 space-y-1">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => handleCategoryChange(category.id)}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                        selectedCategory === category.id
                          ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                      )}
                    >
                      <div className="flex items-center space-x-3">
                        {category.icon && (
                          <span className={selectedCategory === category.id ? "text-blue-600 dark:text-blue-400" : "text-gray-500 dark:text-gray-400"}>
                            {category.icon}
                          </span>
                        )}
                        <span>{category.label}</span>
                      </div>
                      {category.count !== undefined && (
                        <span className={cn(
                          "text-xs px-2 py-0.5 rounded-full",
                          selectedCategory === category.id
                            ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400"
                            : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                        )}>
                          {category.count}
                        </span>
                      )}
                    </button>
                  ))}
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto">
              {pageTitle && (
                <PageHeader
                  title={currentCategory?.label || pageTitle}
                  description={pageDescription}
                  breadcrumbs={breadcrumbs}
                />
              )}
              <div className={cn(
                config.content.padding === 'sm' && 'p-2 sm:p-3',
                config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
                config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
                !config.content.padding && 'p-6'
              )}>
                {children || (
                  <div className="space-y-6">
                    {currentCategory?.sections?.map((section) => (
                      <div key={section.id} className="space-y-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
                            {section.label}
                          </h3>
                          {section.description && (
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {section.description}
                            </p>
                          )}
                        </div>
                        {section.items && section.items.length > 0 && (
                          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 divide-y divide-gray-200 dark:divide-gray-800">
                            {section.items.map((item) => (
                              <div
                                key={item.id}
                                className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                      {item.label}
                                    </h4>
                                    {item.description && (
                                      <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {item.description}
                                      </p>
                                    )}
                                    {item.value && (
                                      <div className="mt-2">
                                        {item.value}
                                      </div>
                                    )}
                                  </div>
                                  {item.action && (
                                    <div className="ml-4">
                                      {item.action}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
        {config.footer.enabled && <AppFooter />}
      </div>
    </div>
  );
};

export default SettingsCenterLayout;

