/**
 * App Header Component
 * 
 * Reusable header component
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Bell, Search, Menu, User, Settings, LogOut } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export interface SearchProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
  showSearch?: boolean;
}

export interface AppHeaderProps {
  title?: string;
  logo?: React.ReactNode;
  actions?: React.ReactNode;
  showSidebarToggle?: boolean;
  showSearch?: boolean;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  className?: string;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  logo,
  actions,
  showSidebarToggle = true,
  showSearch = false,
  searchPlaceholder = 'Search...',
  onSearch,
  className,
}) => {
  const { config, toggleSidebar } = useLayout();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    };

    if (userMenuOpen || searchOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userMenuOpen, searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch && searchQuery) {
      onSearch(searchQuery);
    }
  };

  // Get color scheme
  const { colors } = useColorScheme();

  return (
    <header
      className={cn(
        'flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900',
        `border-b-2 ${colors.border} dark:${colors.borderDark}`,
        config.header.sticky && 'sticky top-0 z-40 shadow-sm',
        'h-16', // Fixed height for alignment
        className
      )}
    >
      <div className="flex items-center space-x-2 sm:space-x-4 min-w-0 flex-1">
        {showSidebarToggle && config.sidebar.enabled && (
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 flex-shrink-0"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
        {logo ? (
          <div className="flex-shrink-0 flex items-center h-8">
            {logo}
          </div>
        ) : (
          <div className="flex-shrink-0 h-8 w-8 rounded-md bg-gradient-to-br from-blue-500 to-purple-600 dark:from-blue-600 dark:to-purple-700 flex items-center justify-center text-white font-bold text-sm">
            A
          </div>
        )}
        {title && (
          <h1 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100 truncate">
            {title}
          </h1>
        )}
      </div>

      <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
        {actions}

        {showSearch && (
          <div className="relative" ref={searchRef}>
            {!searchOpen ? (
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
                title="Search (Ctrl+K)"
              >
                <Search className="h-5 w-5" />
              </button>
            ) : (
              <form onSubmit={handleSearch} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  autoFocus
                  className={`px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 ${colors.ring} w-48`}
                />
                <button
                  type="submit"
                  className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        )}

        {config.header.showNotifications && config.header.notificationPosition !== 'sidebar' && (
          <button className="relative p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full" />
          </button>
        )}

        {config.header.showUserMenu && config.header.profilePosition !== 'sidebar' && (
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <div className={`h-8 w-8 rounded-full ${colors.bg} flex items-center justify-center text-white`}>
                <User className="h-4 w-4" />
              </div>
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-50">
                <div className="py-1">
                  <a
                    href="#profile"
                    className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <User className="h-4 w-4" />
                    <span>Profile</span>
                  </a>
                  <a
                    href="#settings"
                    className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </a>
                  <div className="border-t border-gray-200 dark:border-gray-700 my-1" />
                  <a
                    href="#logout"
                    className="flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default AppHeader;
