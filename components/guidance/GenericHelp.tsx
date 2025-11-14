/**
 * Generic Help Component
 * 
 * Advanced help system with validation and theme support
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { HelpCircle, Search, BookOpen, MessageCircle, Phone, Mail } from 'lucide-react';

export interface HelpSection {
  id: string;
  title: string;
  content: React.ReactNode;
  icon?: React.ReactNode;
}

export interface HelpContact {
  type: 'email' | 'phone' | 'chat';
  label: string;
  value: string;
  icon?: React.ReactNode;
}

export interface GenericHelpProps {
  sections?: HelpSection[];
  contacts?: HelpContact[];
  searchable?: boolean;
  showSearch?: boolean;
  showSections?: boolean;
  showContacts?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onSearch?: (query: string) => void;
  onContact?: (contact: HelpContact) => void;
}

export default function GenericHelp({
  sections = [],
  contacts = [],
  searchable = true,
  showSearch = true,
  showSections = true,
  showContacts = true,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onSearch,
  onContact
}: GenericHelpProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<string | null>(null);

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

  const filteredSections = sections.filter(section =>
    section.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch?.(query);
  };

  const handleSectionClick = (sectionId: string) => {
    setActiveSection(activeSection === sectionId ? null : sectionId);
  };

  const handleContactClick = (contact: HelpContact) => {
    onContact?.(contact);
  };

  const getContactIcon = (type: string) => {
    switch (type) {
      case 'email':
        return <Mail className="h-4 w-4" />;
      case 'phone':
        return <Phone className="h-4 w-4" />;
      case 'chat':
        return <MessageCircle className="h-4 w-4" />;
      default:
        return <HelpCircle className="h-4 w-4" />;
    }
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
        <BookOpen className="h-6 w-6 text-blue-500" />
        <h2 className="text-2xl font-bold text-gray-900">Help Center</h2>
      </div>

      {/* Search */}
      {showSearch && searchable && (
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search help articles..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      )}

      {/* Sections */}
      {showSections && sections.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Help Articles</h3>
          <div className="space-y-2">
            {filteredSections.map((section) => (
              <div key={section.id} className="border border-gray-200 rounded-lg">
                <button
                  onClick={() => handleSectionClick(section.id)}
                  className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 transition-colors"
                >
                  {section.icon && (
                    <div className="flex-shrink-0 text-blue-500">
                      {section.icon}
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{section.title}</h4>
                  </div>
                  <div className="text-gray-400">
                    {activeSection === section.id ? '−' : '+'}
                  </div>
                </button>
                
                {activeSection === section.id && (
                  <div className="px-4 pb-4 border-t border-gray-200">
                    <div className="pt-4">
                      {section.content}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contacts */}
      {showContacts && contacts.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Support</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {contacts.map((contact, index) => (
              <button
                key={index}
                onClick={() => handleContactClick(contact)}
                className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex-shrink-0 text-blue-500">
                  {contact.icon || getContactIcon(contact.type)}
                </div>
                <div className="text-left">
                  <div className="font-medium text-gray-900">{contact.label}</div>
                  <div className="text-sm text-gray-600">{contact.value}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
