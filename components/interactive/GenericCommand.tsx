/**
 * Generic Command Component
 * 
 * Advanced command palette with search, validation, and theme support
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Search, Command, ArrowUp, ArrowDown, Enter, AlertCircle } from 'lucide-react';

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  keywords?: string[];
  disabled?: boolean;
  group?: string;
  action?: () => void;
}

export interface GenericCommandProps {
  items: CommandItem[];
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  placeholder?: string;
  searchable?: boolean;
  groupBy?: string;
  maxHeight?: number;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: CommandItem) => void;
  onSearch?: (query: string) => void;
}

export default function GenericCommand({
  items = [],
  open,
  defaultOpen = false,
  disabled = false,
  placeholder = 'Type a command or search...',
  searchable = true,
  groupBy,
  maxHeight = 300,
  validation,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onOpenChange,
  onSelect,
  onSearch
}: GenericCommandProps) {
  const [internalOpen, setInternalOpen] = useState(open !== undefined ? open : defaultOpen);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const isOpen = open !== undefined ? open : internalOpen;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const variantClasses = {
    default: 'bg-white border-gray-200',
    primary: 'bg-blue-50 border-blue-200',
    success: 'bg-green-50 border-green-200',
    warning: 'bg-yellow-50 border-yellow-200',
    error: 'bg-red-50 border-red-200'
  };

  const errorClasses = hasError ? 'bg-red-50 border-red-200' : '';
  const successClasses = isValid && !hasError ? 'bg-green-50 border-green-200' : '';

  const filteredItems = items.filter(item => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    const matchesLabel = item.label.toLowerCase().includes(query);
    const matchesDescription = item.description?.toLowerCase().includes(query);
    const matchesKeywords = item.keywords?.some(keyword => 
      keyword.toLowerCase().includes(query)
    );
    
    return matchesLabel || matchesDescription || matchesKeywords;
  });

  const groupedItems = groupBy ? 
    filteredItems.reduce((acc, item) => {
      const group = item.group || 'Other';
      if (!acc[group]) acc[group] = [];
      acc[group].push(item);
      return acc;
    }, {} as Record<string, CommandItem[]>) :
    { 'All': filteredItems };

  const handleOpen = () => {
    if (disabled) return;
    
    setInternalOpen(true);
    onOpenChange?.(true);
    setTimeout(() => searchRef.current?.focus(), 0);
  };

  const handleClose = () => {
    setInternalOpen(false);
    onOpenChange?.(false);
    setSearchQuery('');
    setSelectedIndex(0);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setSelectedIndex(0);
    onSearch?.(query);
  };

  const handleSelect = (item: CommandItem) => {
    if (item.disabled) return;
    
    onSelect?.(item);
    item.action?.();
    handleClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    
    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        handleClose();
        break;
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < filteredItems.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : filteredItems.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          handleSelect(filteredItems[selectedIndex]);
        }
        break;
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    if (listRef.current && selectedIndex >= 0) {
      const selectedElement = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      if (selectedElement) {
        selectedElement.scrollIntoView({
          block: 'nearest',
          behavior: 'smooth'
        });
      }
    }
  }, [selectedIndex]);

  return (
    <div className="relative" ref={containerRef}>
      {/* Command Palette */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4">
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-200"
            onClick={handleClose}
          />
          
          {/* Command Panel */}
          <div
            className={cn(
              'relative w-full max-w-2xl bg-white rounded-lg shadow-xl border transition-all duration-200',
              'focus:outline-none',
              sizeClasses[size],
              variantClasses[theme],
              errorClasses,
              successClasses,
              className
            )}
          >
            {/* Search */}
            <div className="flex items-center gap-3 p-4 border-b">
              <Search className="h-5 w-5 text-gray-400" />
              <input
                ref={searchRef}
                type="text"
                placeholder={placeholder}
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={handleFocus}
                onBlur={handleBlur}
                className="flex-1 text-lg border-0 outline-none bg-transparent"
                autoFocus
              />
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">↑↓</kbd>
                <span>to navigate</span>
                <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">↵</kbd>
                <span>to select</span>
                <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">esc</kbd>
                <span>to close</span>
              </div>
            </div>

            {/* Items */}
            <div
              ref={listRef}
              className="max-h-80 overflow-y-auto"
              style={{ maxHeight: `${maxHeight}px` }}
            >
              {Object.entries(groupedItems).map(([groupName, groupItems]) => (
                <div key={groupName}>
                  {groupBy && groupName !== 'All' && (
                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 bg-gray-50">
                      {groupName}
                    </div>
                  )}
                  
                  {groupItems.map((item, index) => {
                    const globalIndex = filteredItems.indexOf(item);
                    const isSelected = globalIndex === selectedIndex;
                    const isDisabled = item.disabled;

                    return (
                      <div
                        key={item.id}
                        data-index={globalIndex}
                        className={cn(
                          'flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors',
                          'hover:bg-gray-100',
                          isSelected && 'bg-blue-50',
                          isDisabled && 'opacity-50 cursor-not-allowed'
                        )}
                        onClick={() => !isDisabled && handleSelect(item)}
                      >
                        {/* Icon */}
                        {item.icon && (
                          <div className="flex-shrink-0">
                            {item.icon}
                          </div>
                        )}

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900">{item.label}</div>
                          {item.description && (
                            <div className="text-sm text-gray-500">{item.description}</div>
                          )}
                        </div>

                        {/* Keyboard Shortcut */}
                        {isSelected && (
                          <div className="flex items-center gap-1 text-xs text-gray-400">
                            <Enter className="h-3 w-3" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}

              {filteredItems.length === 0 && (
                <div className="px-4 py-8 text-center text-gray-500">
                  <Command className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p>No commands found</p>
                  <p className="text-sm">Try a different search term</p>
                </div>
              )}
            </div>

            {/* Validation Message */}
            {validation && validation.message && (
              <div className={cn(
                'px-4 py-3 text-sm flex items-center gap-1 border-t',
                hasError ? 'text-red-600 bg-red-50' : 'text-green-600 bg-green-50'
              )}>
                <AlertCircle className="h-4 w-4" />
                {validation.message}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
