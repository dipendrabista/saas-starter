/**
 * Generic FAQ Component
 * 
 * Advanced FAQ with validation and theme support
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
  tags?: string[];
}

export interface GenericFAQProps {
  items: FAQItem[];
  searchable?: boolean;
  showSearch?: boolean;
  showCategories?: boolean;
  showTags?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onSearch?: (query: string) => void;
  onItemClick?: (item: FAQItem) => void;
}

export default function GenericFAQ({
  items = [],
  searchable = true,
  showSearch = true,
  showCategories = true,
  showTags = true,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onSearch,
  onItemClick
}: GenericFAQProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  const sizeClasses = {
    sm: 'text-sm p-4',
    md: 'text-base p-6',
    lg: 'text-lg p-8'
  };

  const variantClasses = {
    default: 'bg-white border-gray-200',
    primary: 'bg-blue-50 border-blue-200',
    success: 'bg-green-50 border-green-200',
    warning: 'bg-yellow-50 border-yellow-200',
    error: 'bg-red-50 border-red-200'
  };

  const categories = ['all', ...Array.from(new Set(items.map(item => item.category).filter(Boolean)))];

  const filteredItems = items.filter(item => {
    const matchesSearch = !searchQuery || 
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch?.(query);
  };

  const handleItemClick = (item: FAQItem) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(item.id)) {
      newOpenItems.delete(item.id);
    } else {
      newOpenItems.add(item.id);
    }
    setOpenItems(newOpenItems);
    onItemClick?.(item);
  };

  return (
    <div className={cn(
      'w-full max-w-4xl mx-auto',
      sizeClasses[size],
      variantClasses[theme],
      className
    )}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <HelpCircle className="h-6 w-6 text-blue-500" />
        <h2 className="text-2xl font-bold text-gray-900">Frequently Asked Questions</h2>
      </div>

      {/* Search */}
      {showSearch && searchable && (
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search FAQs..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      )}

      {/* Categories */}
      {showCategories && categories.length > 1 && (
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  'px-4 py-2 rounded-md text-sm font-medium transition-colors',
                  selectedCategory === category
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                {category === 'all' ? 'All' : category}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* FAQ Items */}
      <div className="space-y-4">
        {filteredItems.map((item) => {
          const isOpen = openItems.has(item.id);
          
          return (
            <div key={item.id} className="border border-gray-200 rounded-lg">
              <button
                onClick={() => handleItemClick(item)}
                className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{item.question}</h3>
                  {item.category && (
                    <div className="text-sm text-gray-500 mt-1">
                      {item.category}
                    </div>
                  )}
                </div>
                <div className="text-gray-400">
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </div>
              </button>
              
              {isOpen && (
                <div className="px-4 pb-4 border-t border-gray-200">
                  <div className="pt-4">
                    <p className="text-gray-700 leading-relaxed">{item.answer}</p>
                    
                    {/* Tags */}
                    {showTags && item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4">
                        {item.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* No Results */}
      {filteredItems.length === 0 && (
        <div className="text-center py-12">
          <HelpCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No FAQs found</h3>
          <p className="text-gray-600">
            Try adjusting your search or category filter.
          </p>
        </div>
      )}
    </div>
  );
}
