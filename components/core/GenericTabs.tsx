/**
 * Generic Tabs Component
 * 
 * Flexible tabs component with multiple variants and themes
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
  disabled?: boolean;
  icon?: React.ReactNode;
  badge?: string | number;
}

export interface GenericTabsProps {
  tabs: TabItem[];
  defaultActiveTab?: string;
  variant?: 'default' | 'pills' | 'underline' | 'cards';
  size?: 'sm' | 'md' | 'lg';
  theme?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  tabClassName?: string;
  contentClassName?: string;
  onChange?: (activeTab: string) => void;
}

export default function GenericTabs({
  tabs = [],
  defaultActiveTab,
  variant = 'default',
  size = 'md',
  theme = 'default',
  orientation = 'horizontal',
  className = '',
  tabClassName = '',
  contentClassName = '',
  onChange
}: GenericTabsProps) {
  const [activeTab, setActiveTab] = useState(
    defaultActiveTab || tabs[0]?.id || ''
  );

  const handleTabClick = (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId);
    if (tab && !tab.disabled) {
      setActiveTab(tabId);
      onChange?.(tabId);
    }
  };

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-sm',
    lg: 'px-6 py-4 text-base'
  };

  const themeClasses = {
    default: 'text-gray-600 hover:text-gray-900',
    primary: 'text-blue-600 hover:text-blue-700',
    secondary: 'text-gray-600 hover:text-gray-900',
    success: 'text-green-600 hover:text-green-700',
    warning: 'text-yellow-600 hover:text-yellow-700',
    error: 'text-red-600 hover:text-red-700'
  };

  const activeThemeClasses = {
    default: 'text-gray-900 border-gray-900',
    primary: 'text-blue-600 border-blue-600',
    secondary: 'text-gray-900 border-gray-900',
    success: 'text-green-600 border-green-600',
    warning: 'text-yellow-600 border-yellow-600',
    error: 'text-red-600 border-red-600'
  };

  const variantClasses = {
    default: 'border-b-2 border-transparent',
    pills: 'rounded-md',
    underline: 'border-b-2 border-transparent',
    cards: 'border border-transparent rounded-t-md'
  };

  const activeVariantClasses = {
    default: 'border-b-2',
    pills: 'bg-gray-100',
    underline: 'border-b-2',
    cards: 'border border-gray-200 border-b-0 bg-white'
  };

  const renderTab = (tab: TabItem) => {
    const isActive = activeTab === tab.id;
    const isDisabled = tab.disabled;

    return (
      <button
        key={tab.id}
        onClick={() => handleTabClick(tab.id)}
        disabled={isDisabled}
        className={cn(
          'flex items-center gap-2 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
          sizeClasses[size],
          variantClasses[variant],
          isActive ? activeVariantClasses[variant] : '',
          isActive ? activeThemeClasses[theme] : themeClasses[theme],
          isDisabled && 'opacity-50 cursor-not-allowed',
          tabClassName
        )}
      >
        {tab.icon && (
          <span className="flex-shrink-0">
            {tab.icon}
          </span>
        )}
        <span>{tab.label}</span>
        {tab.badge && (
          <span className={cn(
            'px-2 py-1 text-xs font-medium rounded-full',
            isActive ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'
          )}>
            {tab.badge}
          </span>
        )}
      </button>
    );
  };

  const activeTabContent = tabs.find(tab => tab.id === activeTab)?.content;

  if (orientation === 'vertical') {
    return (
      <div className={cn('flex', className)}>
        {/* Tab List */}
        <div className="flex flex-col space-y-1 border-r border-gray-200 pr-4">
          {tabs.map(renderTab)}
        </div>
        
        {/* Tab Content */}
        <div className={cn('flex-1 pl-4', contentClassName)}>
          {activeTabContent}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      {/* Tab List */}
      <div className="border-b border-gray-200">
        <nav className={cn(
          'flex space-x-8',
          variant === 'pills' && 'space-x-2',
          variant === 'cards' && 'space-x-0'
        )}>
          {tabs.map(renderTab)}
        </nav>
      </div>
      
      {/* Tab Content */}
      <div className={cn('mt-4', contentClassName)}>
        {activeTabContent}
      </div>
    </div>
  );
}
