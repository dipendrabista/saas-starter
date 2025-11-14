/**
 * App Sidebar Component
 * 
 * Reusable sidebar component
 */

'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, User, Settings, LogOut, ChevronUp, Bell } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export interface SidebarItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  badge?: string | number;
  active?: boolean;
  children?: SidebarItem[];
}

export interface AppSidebarProps {
  items?: SidebarItem[];
  brand?: {
    logo?: React.ReactNode;
    name?: string;
  };
  variant?: 'default' | 'mini' | 'floating';
  className?: string;
  showUserProfile?: boolean;
  userProfile?: {
    name?: string;
    email?: string;
    avatar?: React.ReactNode;
    onProfileClick?: () => void;
    onSettingsClick?: () => void;
    onLogoutClick?: () => void;
  };
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  items = [],
  brand,
  variant,
  className,
  showUserProfile = false,
  userProfile,
}) => {
  const { config, toggleSidebar } = useLayout();
  const sidebarConfig = config.sidebar;
  const isCollapsed = sidebarConfig.collapsed;
  const isMini = sidebarConfig.mini || variant === 'mini';
  const [isMobile, setIsMobile] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  
  // Check if profile should be shown in sidebar
  const shouldShowProfileInSidebar = 
    showUserProfile || 
    (config.header.showUserMenu && config.header.profilePosition === 'sidebar');
  
  // Check if notifications should be shown in sidebar
  const shouldShowNotificationsInSidebar = 
    config.header.showNotifications && config.header.notificationPosition === 'sidebar';

  // Default user profile data if not provided but should be shown
  const defaultUserProfile = {
    name: 'John Doe',
    email: 'john.doe@example.com',
  };

  const displayUserProfile = shouldShowProfileInSidebar 
    ? (userProfile || defaultUserProfile)
    : null;

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close sidebar on mobile when clicking outside
  useEffect(() => {
    if (!isMobile || isCollapsed) {
      return;
    }
    
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('aside') && !target.closest('button[aria-label="Toggle sidebar"]')) {
        toggleSidebar();
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobile, isCollapsed, toggleSidebar]);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    if (userMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userMenuOpen]);

  // Get color scheme
  const { colors } = useColorScheme();

  const renderHoverPopover = (item: SidebarItem) => {
    if (!hoveredItem || hoveredItem !== item.id || (!isCollapsed && !isMini)) {
      return null;
    }

    return (
      <motion.div
        initial={{ opacity: 0, x: sidebarConfig.position === 'right' ? 10 : -10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: sidebarConfig.position === 'right' ? 10 : -10 }}
        onMouseEnter={() => setHoveredItem(item.id)}
        onMouseLeave={() => setHoveredItem(null)}
        className={cn(
          'absolute',
          'z-[9999]',
          sidebarConfig.position === 'right' ? 'right-full mr-2' : 'left-full ml-2',
          'bg-white dark:bg-gray-900',
          'border-2 rounded-lg shadow-xl',
          `${colors.border} dark:${colors.borderDark}`,
          'min-w-[200px]',
          'py-2'
        )}
        style={{
          top: 0,
          zIndex: 9999,
          position: 'absolute',
        }}
      >
        {/* Main Item */}
        <a
          href={item.href || '#'}
          onClick={item.onClick}
          className={cn(
            'flex items-center px-4 py-2 text-sm rounded-md mx-1',
            item.active
              ? colors.active
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
          )}
        >
          {item.icon && <span className="mr-2 flex-shrink-0">{item.icon}</span>}
          <span className="flex-1">{item.label}</span>
          {item.badge && (
            <span className={cn('ml-2 px-2 py-0.5 text-xs text-white rounded-full', colors.badge)}>
              {item.badge}
            </span>
          )}
        </a>

        {/* Children Items */}
        {item.children && item.children.length > 0 && (
          <>
            <div className="border-t border-gray-200 dark:border-gray-800 my-1"></div>
            <div className="py-1">
              {item.children.map((child) => (
                <a
                  key={child.id}
                  href={child.href || '#'}
                  onClick={child.onClick}
                  className={cn(
                    'flex items-center px-4 py-2 text-sm rounded-md mx-1',
                    'text-gray-700 dark:text-gray-300',
                    'hover:bg-gray-100 dark:hover:bg-gray-800'
                  )}
                >
                  {child.icon && <span className="mr-2 flex-shrink-0">{child.icon}</span>}
                  <span>{child.label}</span>
                  {child.badge && (
                    <span className={cn('ml-auto px-2 py-0.5 text-xs text-white rounded-full', colors.badge)}>
                      {child.badge}
                    </span>
                  )}
                </a>
              ))}
            </div>
          </>
        )}
      </motion.div>
    );
  };

  const renderItem = (item: SidebarItem, level: number = 0) => {
    // Hide nested children when collapsed
    if (isCollapsed && level > 0) {
      return null;
    }

    const content = (
      <div className={cn(
        'flex items-center',
        isCollapsed || isMini ? 'justify-center' : 'space-x-3'
      )}>
        {item.icon && <span className={cn('flex-shrink-0', isCollapsed || isMini ? '' : '')}>{item.icon}</span>}
        {!isCollapsed && !isMini && (
          <>
            <span className="flex-1 text-left">{item.label}</span>
            {item.badge && (
              <span className={cn('px-2 py-0.5 text-xs text-white rounded-full', colors.badge)}>
                {item.badge}
              </span>
            )}
          </>
        )}
      </div>
    );

    return (
      <div
        key={item.id}
        className={cn(
          'relative',
          !isCollapsed && !isMini && level > 0 && 'ml-4'
        )}
        onMouseEnter={() => (isCollapsed || isMini) && setHoveredItem(item.id)}
        onMouseLeave={() => (isCollapsed || isMini) && setHoveredItem(null)}
      >
        {item.href ? (
          <a
            href={item.href}
            className={cn(
              'flex items-center rounded-md transition-colors',
              isCollapsed || isMini ? 'justify-center px-2 py-2' : 'px-3 py-2',
              item.active
                ? colors.active
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            )}
            title={isCollapsed || isMini ? item.label : undefined}
          >
            {content}
          </a>
        ) : (
          <button
            onClick={item.onClick}
            className={cn(
              'flex items-center rounded-md transition-colors',
              isCollapsed || isMini ? 'justify-center px-2 py-2 w-full' : 'w-full px-3 py-2 text-left',
              item.active
                ? colors.active
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            )}
            title={isCollapsed || isMini ? item.label : undefined}
          >
            {content}
          </button>
        )}
        
        {/* Hover Popover for Collapsed State */}
        {(isCollapsed || isMini) && renderHoverPopover(item)}
        
        {item.children && !isCollapsed && !isMini && (
          <div className="mt-1 space-y-1">
            {item.children.map((child) => renderItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  // Mobile: hide sidebar when collapsed
  if (isMobile && isCollapsed) {
    return null;
  }

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && !isCollapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={toggleSidebar}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      <motion.aside
        initial={false}
        animate={{
          width: isMobile
            ? (isCollapsed ? 0 : 256)
            : (isCollapsed || isMini ? 64 : 256),
          x: isMobile && isCollapsed ? -256 : 0,
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={cn(
          'flex flex-col bg-white dark:bg-gray-900',
          `border-r-2 ${colors.border} dark:${colors.borderDark}`,
          'fixed lg:relative inset-y-0 left-0 z-50 lg:z-40',
          'overflow-visible',
          sidebarConfig.position === 'right' && 'border-l-2 border-r-0 right-0 left-auto',
          variant === 'floating' && 'rounded-lg shadow-lg',
          className
        )}
        style={{ overflow: 'visible' }}
      >
      {brand && (
        <div className={cn(
          'flex items-center',
          `border-b-2 ${colors.border} dark:${colors.borderDark}`,
          'h-16', // Match header height for border alignment
          isCollapsed || isMini ? 'justify-center px-2' : 'justify-between px-4'
        )}>
          {isCollapsed || isMini ? (
            <div className="flex items-center justify-center w-full">
              {brand.logo}
            </div>
          ) : (
            <>
              <div className="flex items-center space-x-2 min-w-0">
                {brand.logo && <span className="flex-shrink-0">{brand.logo}</span>}
                {brand.name && (
                  <span className="font-semibold text-gray-900 dark:text-gray-100 text-sm sm:text-base truncate">
                    {brand.name}
                  </span>
                )}
              </div>
              <button
                onClick={toggleSidebar}
                className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 flex-shrink-0"
                aria-label="Toggle sidebar"
              >
                {isMobile ? (
                  <X className="h-4 w-4" />
                ) : sidebarConfig.position === 'left' ? (
                  <ChevronLeft className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            </>
          )}
        </div>
      )}

      <nav 
        className={cn(
          'flex-1 p-4 space-y-1',
          !isCollapsed && !isMini ? 'overflow-y-auto' : 'overflow-visible'
        )}
        style={
          (isCollapsed || isMini) 
            ? { overflow: 'visible', position: 'relative' as const } 
            : undefined
        }
      >
        <AnimatePresence mode="wait">
          {items.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderItem(item)}
            </motion.div>
          ))}
        </AnimatePresence>
      </nav>

      {/* Notifications Section */}
      {shouldShowNotificationsInSidebar && (
        <div 
          className={cn(
            `border-t-2 ${colors.border} dark:${colors.borderDark} p-4`,
            isCollapsed || isMini ? 'flex justify-center' : ''
          )}
        >
          <button
            className={cn(
              'relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors',
              isCollapsed || isMini ? '' : 'w-full flex items-center justify-center'
            )}
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full" />
          </button>
        </div>
      )}

      {/* User Profile Section at Bottom */}
      {shouldShowProfileInSidebar && displayUserProfile && (
        <div 
          className={cn(
            `border-t-2 ${colors.border} dark:${colors.borderDark} p-4 relative`,
            'z-50',
            isCollapsed || isMini ? 'flex justify-center' : ''
          )}
          ref={userMenuRef}
          style={{ zIndex: 1000 }}
        >
          {isCollapsed || isMini ? (
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="User menu"
            >
              {(displayUserProfile as any).avatar || (
                <div className={`w-8 h-8 rounded-full ${colors.bg} flex items-center justify-center text-white font-medium`}>
                  {(displayUserProfile.name?.[0] || 'U').toUpperCase()}
                </div>
              )}
            </button>
          ) : (
            <>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className={cn(
                  'w-full flex items-center space-x-3 px-3 py-2 rounded-lg',
                  'hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors',
                  userMenuOpen && 'bg-gray-100 dark:bg-gray-800'
                )}
              >
                {(displayUserProfile as any).avatar || (
                  <div className={`w-10 h-10 rounded-full ${colors.bg} flex items-center justify-center text-white font-medium flex-shrink-0`}>
                    {(displayUserProfile.name?.[0] || 'U').toUpperCase()}
                  </div>
                )}
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {displayUserProfile.name || 'User'}
                  </p>
                  {displayUserProfile.email && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {displayUserProfile.email}
                    </p>
                  )}
                </div>
                <ChevronUp className={cn(
                  'h-4 w-4 text-gray-400 transition-transform flex-shrink-0',
                  userMenuOpen && 'transform rotate-180'
                )} />
              </button>

              {/* User Menu Dropdown */}
              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className={cn(
                      'absolute bottom-full left-0 right-0 mb-2',
                      'bg-white dark:bg-gray-900',
                      'rounded-lg shadow-xl border-2 border-gray-200 dark:border-gray-800',
                      `${colors.border} dark:${colors.borderDark}`,
                      'space-y-1 p-2'
                    )}
                    style={{ zIndex: 9999 }}
                  >
                    {((displayUserProfile as any).onProfileClick || true) && (
                      <button
                        onClick={() => {
                          (displayUserProfile as any).onProfileClick?.();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                      >
                        <User className="h-4 w-4" />
                        <span>Profile</span>
                      </button>
                    )}
                    {((displayUserProfile as any).onSettingsClick || true) && (
                      <button
                        onClick={() => {
                          (displayUserProfile as any).onSettingsClick?.();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                      >
                        <Settings className="h-4 w-4" />
                        <span>Settings</span>
                      </button>
                    )}
                    <div className="border-t border-gray-200 dark:border-gray-700 my-1" />
                    {((displayUserProfile as any).onLogoutClick || true) && (
                      <button
                        onClick={() => {
                          (displayUserProfile as any).onLogoutClick?.();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Logout</span>
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      )}
    </motion.aside>
    </>
  );
};

export default AppSidebar;
