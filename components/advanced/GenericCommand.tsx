/**
 * Generic Command Component
 * 
 * A command palette/search interface component
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, Command, ArrowUp, ArrowDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CommandItem {
  id: string;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  keywords?: string[];
  action: () => void;
  disabled?: boolean;
  group?: string;
}

export interface GenericCommandProps {
  items: CommandItem[];
  placeholder?: string;
  emptyText?: string;
  className?: string;
  onSelect?: (item: CommandItem) => void;
  onClose?: () => void;
  open?: boolean;
  groups?: string[];
}

export const GenericCommand: React.FC<GenericCommandProps> = ({
  items,
  placeholder = "Type a command or search...",
  emptyText = "No results found",
  className,
  onSelect,
  onClose,
  open = false,
  groups = [],
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(() => {
    if (!query) return items;

    return items.filter(item => {
      const searchText = `${item.title} ${item.description || ''} ${item.keywords?.join(' ') || ''}`.toLowerCase();
      return searchText.includes(query.toLowerCase()) && !item.disabled;
    });
  }, [items, query]);

  const groupedItems = useMemo(() => {
    if (groups.length === 0) return { 'All': filteredItems };

    const grouped: Record<string, CommandItem[]> = {};
    groups.forEach(group => {
      grouped[group] = filteredItems.filter(item => item.group === group);
    });
    
    // Add ungrouped items
    const ungrouped = filteredItems.filter(item => !item.group);
    if (ungrouped.length > 0) {
      grouped['Other'] = ungrouped;
    }

    return grouped;
  }, [filteredItems, groups]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const totalItems = filteredItems.length;
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % totalItems);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + totalItems) % totalItems);
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          handleSelect(filteredItems[selectedIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        onClose?.();
        break;
    }
  };

  const handleSelect = (item: CommandItem) => {
    if (item.disabled) return;
    
    item.action();
    onSelect?.(item);
    setQuery('');
    setSelectedIndex(0);
  };

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  return (
    <div className={cn(
      'fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-20',
      className
    )}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-96 overflow-hidden">
        <div className="flex items-center border-b px-4 py-3">
          <Search className="h-4 w-4 text-gray-400 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 outline-none text-sm"
          />
          <div className="flex items-center text-xs text-gray-400 ml-3">
            <Command className="h-3 w-3 mr-1" />
            <span>ESC to close</span>
          </div>
        </div>

        <div ref={listRef} className="max-h-80 overflow-y-auto">
          {Object.keys(groupedItems).length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-500">
              {emptyText}
            </div>
          ) : (
            Object.entries(groupedItems).map(([groupName, groupItems]) => (
              <div key={groupName}>
                {groupName !== 'All' && (
                  <div className="px-4 py-2 text-xs font-medium text-gray-500 bg-gray-50 border-b">
                    {groupName}
                  </div>
                )}
                {groupItems.map((item, index) => {
                  const globalIndex = filteredItems.findIndex(i => i.id === item.id);
                  const isSelected = globalIndex === selectedIndex;
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      disabled={item.disabled}
                      className={cn(
                        'w-full flex items-center px-4 py-3 text-left transition-colors duration-150',
                        'hover:bg-gray-50 focus:outline-none',
                        isSelected && 'bg-blue-50 text-blue-900',
                        item.disabled && 'opacity-50 cursor-not-allowed'
                      )}
                    >
                      <div className="flex-shrink-0 mr-3">
                        {item.icon || <Command className="h-4 w-4 text-gray-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{item.title}</div>
                        {item.description && (
                          <div className="text-xs text-gray-500 truncate mt-1">
                            {item.description}
                          </div>
                        )}
                      </div>
                      {isSelected && (
                        <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default GenericCommand;
