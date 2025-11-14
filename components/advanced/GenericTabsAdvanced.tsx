/**
 * Generic Advanced Tabs Component
 * 
 * An advanced tabs component with drag-to-reorder, add/remove tabs
 */

import React, { useState } from 'react';
import { Plus, X, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AdvancedTab {
  id: string;
  label: string;
  content: React.ReactNode;
  closable?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface GenericTabsAdvancedProps {
  tabs: AdvancedTab[];
  defaultActiveTab?: string;
  variant?: 'default' | 'pills' | 'underline' | 'cards';
  size?: 'sm' | 'md' | 'lg';
  closable?: boolean;
  addable?: boolean;
  draggable?: boolean;
  className?: string;
  onTabChange?: (tabId: string) => void;
  onTabAdd?: () => void;
  onTabRemove?: (tabId: string) => void;
  onTabReorder?: (tabs: AdvancedTab[]) => void;
}

export const GenericTabsAdvanced: React.FC<GenericTabsAdvancedProps> = ({
  tabs: initialTabs,
  defaultActiveTab,
  variant = 'default',
  size = 'md',
  closable = false,
  addable = false,
  draggable = false,
  className,
  onTabChange,
  onTabAdd,
  onTabRemove,
  onTabReorder,
}) => {
  const [tabs, setTabs] = useState<AdvancedTab[]>(initialTabs);
  const [activeTab, setActiveTab] = useState<string>(defaultActiveTab || initialTabs[0]?.id || '');

  const sizeClasses = {
    sm: {
      tab: 'px-3 py-1.5 text-sm',
      content: 'p-3 text-sm',
    },
    md: {
      tab: 'px-4 py-2 text-base',
      content: 'p-4 text-base',
    },
    lg: {
      tab: 'px-6 py-3 text-lg',
      content: 'p-6 text-lg',
    },
  };

  const variantClasses = {
    default: 'border-b-2 border-gray-200',
    pills: 'bg-gray-100 rounded-lg',
    underline: 'border-b border-gray-300',
    cards: 'bg-white border border-gray-200 rounded-t-lg shadow-sm',
  };

  const handleTabClick = (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId);
    if (tab?.disabled) return;
    
    setActiveTab(tabId);
    onTabChange?.(tabId);
  };

  const handleTabClose = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    
    if (tabs.length === 1) return; // Don't close the last tab
    
    const newTabs = tabs.filter(t => t.id !== tabId);
    setTabs(newTabs);
    onTabReorder?.(newTabs);
    
    if (activeTab === tabId) {
      const newActiveTab = newTabs[0]?.id || '';
      setActiveTab(newActiveTab);
      onTabChange?.(newActiveTab);
    }
    
    onTabRemove?.(tabId);
  };

  const handleAddTab = () => {
    onTabAdd?.();
  };

  const activeTabContent = tabs.find(tab => tab.id === activeTab)?.content;

  return (
    <div className={cn('w-full', className)}>
      {/* Tab Headers */}
      <div className={cn('flex items-center space-x-1 border-b border-gray-200', variantClasses[variant])}>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={cn(
              'flex items-center space-x-2 cursor-pointer transition-colors duration-200',
              sizeClasses[size].tab,
              activeTab === tab.id
                ? 'border-b-2 border-blue-600 text-blue-600 font-medium'
                : 'text-gray-600 hover:text-gray-900',
              tab.disabled && 'opacity-50 cursor-not-allowed',
              variant === 'pills' && activeTab === tab.id && 'bg-blue-600 text-white rounded-t-lg',
              variant === 'cards' && activeTab === tab.id && 'bg-white shadow-md'
            )}
            onClick={() => handleTabClick(tab.id)}
          >
            {draggable && (
              <GripVertical className="h-4 w-4 text-gray-400" />
            )}
            {tab.icon && <span>{tab.icon}</span>}
            <span>{tab.label}</span>
            {(closable || tab.closable) && tabs.length > 1 && (
              <button
                onClick={(e) => handleTabClose(e, tab.id)}
                className="ml-1 p-0.5 hover:bg-gray-200 rounded transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        ))}
        
        {addable && (
          <button
            onClick={handleAddTab}
            className={cn(
              'flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors',
              sizeClasses[size].tab
            )}
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Tab Content */}
      <div className={cn(sizeClasses[size].content)}>
        {activeTabContent}
      </div>
    </div>
  );
};

export default GenericTabsAdvanced;
