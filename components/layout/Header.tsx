'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions, useOrganizationPermissions } from '@/hooks/usePermissions';
import { Button } from '@/components/common/Button';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { ColorPicker } from '@/components/common/ColorPicker';
import { OrganizationSwitcher } from '@/components/layout/OrganizationSwitcher';
import { useTheme } from '@/hooks/useTheme';
import { ROLE } from '@/lib/constants/roles';
import {
  Menu,
  X,
  User,
  LogOut,
  Bell,
  MessageSquare,
  Users,
  Settings,
  AlertCircle,
  Building2,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';

export function Header() {
  const { user, logout } = useAuth();
  const { hasPermission } = usePermissions();
  const orgPerms = useOrganizationPermissions();
  const { colorScheme, setColorScheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [notifications, setNotifications] = React.useState<any[]>([]);
  const [showNotifications, setShowNotifications] = React.useState(false);
  const pathname = usePathname();

  // Check if we're on a dashboard page (hide marketing links)
  const isDashboardPage =
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/organizations') ||
    pathname?.startsWith('/organization/') ||
    pathname?.startsWith('/tenant/') ||
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/profile') ||
    pathname?.startsWith('/settings');

  const handleSignOut = async () => {
    await logout();
    window.location.href = '/';
  };

  // Generate role-based notifications
  React.useEffect(() => {
    if (user?.role) {
      const roleBasedNotifications = generateRoleBasedNotifications(user.role);
      setNotifications(roleBasedNotifications);
    }
  }, [user?.role]);

  // Close notifications when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (showNotifications && !target.closest('.notifications-container')) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifications]);

  // Generate notifications based on user role
  const generateRoleBasedNotifications = (role: string) => {
    const baseNotifications = [
      {
        id: 1,
        type: 'announcement',
        title: 'System Maintenance',
        message: 'Scheduled maintenance on Sunday 2 AM - 4 AM',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        icon: AlertCircle,
        unread: true,
      },
    ];

    switch (role) {
      case ROLE.MEMBER:
        return [
          ...baseNotifications,
          {
            id: 2,
            type: 'invite',
            title: 'New Team Invitation',
            message: "You've been invited to join the Planning Committee",
            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
            icon: Users,
            unread: true,
          },
          {
            id: 3,
            type: 'task',
            title: 'New Task Assigned',
            message: 'Review project proposal #PRJ-2024-001',
            timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
            icon: MessageSquare,
            unread: true,
          },
        ];

      case ROLE.ORGANIZATION_MANAGER:
        return [
          ...baseNotifications,
          {
            id: 2,
            type: 'user',
            title: 'New User Registration',
            message: 'John Doe has requested access to the organization',
            timestamp: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
            icon: Users,
            unread: true,
          },
          {
            id: 3,
            type: 'project',
            title: 'Project Update',
            message: 'Project Alpha has been updated with new requirements',
            timestamp: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
            icon: Settings,
            unread: true,
          },
        ];

      case ROLE.TENANT_ADMIN:
        return [
          ...baseNotifications,
          {
            id: 2,
            type: 'user',
            title: 'New User Registration',
            message: 'Jane Smith has requested admin access',
            timestamp: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
            icon: Users,
            unread: true,
          },
          {
            id: 3,
            type: 'system',
            title: 'System Alert',
            message: 'High CPU usage detected on server',
            timestamp: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
            icon: Settings,
            unread: true,
          },
        ];

      case ROLE.SUPER_ADMIN:
        return [
          ...baseNotifications,
          {
            id: 2,
            type: 'tenant',
            title: 'New Organization Request',
            message: 'Acme Corp has requested platform access',
            timestamp: new Date(Date.now() - 20 * 60 * 1000), // 20 minutes ago
            icon: Users,
            unread: true,
          },
          {
            id: 3,
            type: 'security',
            title: 'Security Alert',
            message: 'Multiple failed login attempts detected',
            timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
            icon: AlertCircle,
            unread: true,
          },
        ];

      default:
        return baseNotifications;
    }
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/90 shadow-soft">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-4">
          <Link
            href="/"
            className="flex items-center space-x-2 group"
            aria-label="SaaS Starter - Go to homepage"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80 shadow-soft group-hover:shadow-glow transition-all duration-300 group-hover:scale-110">
              <span className="text-lg font-bold text-primary-foreground">
                S
              </span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              SaaS Starter
            </span>
          </Link>

          {/* Tenant Information - Only show for authenticated users on dashboard pages */}
          {user && isDashboardPage && user.tenant && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-muted/50 border">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">
                {user.tenant.name}
              </span>
            </div>
          )}
        </div>

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center space-x-6 md:flex"
          role="navigation"
          aria-label="Main navigation"
        >
          {/* Marketing links - only show on home page */}
          {!isDashboardPage && (
            <>
              <Link
                href="/features"
                className="text-sm font-medium text-muted-foreground transition-all duration-200 hover:text-foreground hover:scale-105 relative group"
              >
                Features
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full" />
              </Link>
              <Link
                href="/pricing"
                className="text-sm font-medium text-muted-foreground transition-all duration-200 hover:text-foreground hover:scale-105 relative group"
              >
                Pricing
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full" />
              </Link>
              <Link
                href="/docs"
                className="text-sm font-medium text-muted-foreground transition-all duration-200 hover:text-foreground hover:scale-105 relative group"
              >
                Docs
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full" />
              </Link>
              <Link
                href="/subscription"
                className="text-sm font-medium text-muted-foreground transition-all duration-200 hover:text-foreground hover:scale-105 relative group"
              >
                Subscription
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full" />
              </Link>
            </>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center space-x-4 md:flex">
          <ColorPicker
            currentScheme={colorScheme}
            onColorChange={setColorScheme}
          />
          <ThemeToggle />

          {user && isDashboardPage && orgPerms.canSwitchOrganization && <OrganizationSwitcher />}

          {/* Notifications - Only show for authenticated users */}
          {user && (
            <div className="relative notifications-container">
              <Button
                variant="ghost"
                size="icon"
                className="relative h-9 w-9"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 h-5 min-w-[1.25rem] rounded-full bg-red-500/100 text-xs text-white flex items-center justify-center px-1">
                    {unreadCount}
                  </span>
                )}
                <span className="sr-only">Notifications</span>
              </Button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 top-full mt-2 w-80 rounded-lg border bg-background shadow-lg z-50">
                  <div className="p-4 border-b border-border">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-foreground">
                        Notifications
                      </h3>
                      {unreadCount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs h-6 px-2"
                          onClick={() => {
                            setNotifications((prev) =>
                              prev.map((n) => ({ ...n, unread: false }))
                            );
                          }}
                        >
                          Mark all read
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-muted-foreground">
                        No notifications
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-4 border-b border-border cursor-pointer hover:bg-accent/50 transition-colors ${
                            notification.unread ? 'bg-primary/5' : ''
                          }`}
                          onClick={() => {
                            setNotifications((prev) =>
                              prev.map((n) =>
                                n.id === notification.id
                                  ? { ...n, unread: false }
                                  : n
                              )
                            );
                          }}
                        >
                          <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 mt-2">
                              <notification.icon className="h-4 w-4 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <h4 className="text-sm font-medium text-foreground">
                                  {notification.title}
                                </h4>
                                {notification.unread && (
                                  <div className="h-2 w-2 rounded-full bg-primary"></div>
                                )}
                              </div>
                              <p className="text-xs mt-2 text-muted-foreground">
                                {notification.message}
                              </p>
                              <p className="text-xs mt-2 text-muted-foreground/70">
                                {notification.timestamp.toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <User className="h-4 w-4" />
                  <span className="sr-only">User menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <div className="p-1">
                  {/* User Info Section */}
                  <div className="px-2 py-3 border-b border-border">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-sm font-semibold">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {user?.name || 'User'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {user?.email || 'user@example.com'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="py-1">
                    <Link
                      href="/dashboard"
                      className="block w-full px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground rounded-sm"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/organizations"
                      className="block w-full px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground rounded-sm"
                    >
                      My Organizations
                    </Link>
                    <Link
                      href="/profile"
                      className="block w-full px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground rounded-sm"
                    >
                      Profile
                    </Link>
                    <Link
                      href="/settings"
                      className="block w-full px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground rounded-sm"
                    >
                      Settings
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="flex w-full items-center px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground rounded-sm"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center space-x-2">
              <Button variant="ghost" asChild>
                <Link href="/auth/login">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/auth/signup">Get started</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label={
            isMobileMenuOpen ? 'Close mobile menu' : 'Open mobile menu'
          }
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {isMobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
          <span className="sr-only">Toggle menu</span>
        </Button>
      </div>

      {/* Mobile Notifications Dropdown */}
      {showNotifications && (
        <div className="absolute right-4 top-full mt-2 w-80 rounded-lg border bg-background shadow-lg z-50 md:hidden">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">Notifications</h3>
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs h-6 px-2"
                  onClick={() => {
                    setNotifications((prev) =>
                      prev.map((n) => ({ ...n, unread: false }))
                    );
                  }}
                >
                  Mark all read
                </Button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                No notifications
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b border-border cursor-pointer hover:bg-accent/50 transition-colors ${
                    notification.unread ? 'bg-primary/5' : ''
                  }`}
                  onClick={() => {
                    setNotifications((prev) =>
                      prev.map((n) =>
                        n.id === notification.id ? { ...n, unread: false } : n
                      )
                    );
                  }}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-2">
                      <notification.icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-foreground">
                          {notification.title}
                        </h4>
                        {notification.unread && (
                          <div className="h-2 w-2 rounded-full bg-primary"></div>
                        )}
                      </div>
                      <p className="text-xs mt-2 text-muted-foreground">
                        {notification.message}
                      </p>
                      <p className="text-xs mt-2 text-muted-foreground/70">
                        {notification.timestamp.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t bg-background md:hidden"
        >
          <div className="container space-y-4 py-4">
            <nav
              className="flex flex-col space-y-2"
              role="navigation"
              aria-label="Mobile navigation"
            >
              {/* Marketing links - only show on home page */}
              {!isDashboardPage && (
                <>
                  <Link
                    href="/features"
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Features
                  </Link>
                  <Link
                    href="/pricing"
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Pricing
                  </Link>
                  <Link
                    href="/docs"
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Docs
                  </Link>
                  <Link
                    href="/subscription"
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Subscription
                  </Link>
                  <Link
                    href="/color-customization"
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Colors
                  </Link>
                </>
              )}

              {/* Dashboard links - only show on dashboard pages */}
              {isDashboardPage && (
                <>
                  <Link
                    href="/organizations"
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Organizations
                  </Link>
                  {/* ✅ Database-driven: Admin link based on permissions */}
                  {hasPermission('admin:view_panel') && (
                    <Link
                      href="/admin"
                      className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Admin
                    </Link>
                  )}
                </>
              )}
            </nav>

            <div className="flex items-center justify-between border-t pt-4">
              <div className="flex items-center space-x-2">
                <ColorPicker
                  currentScheme={colorScheme}
                  onColorChange={setColorScheme}
                />
                <ThemeToggle />

                {/* Mobile Notifications */}
                {user && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative h-9 w-9"
                    onClick={() => setShowNotifications(!showNotifications)}
                  >
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 h-5 min-w-[1.25rem] rounded-full bg-red-500/100 text-xs text-white flex items-center justify-center px-1">
                        {unreadCount}
                      </span>
                    )}
                    <span className="sr-only">Notifications</span>
                  </Button>
                )}
              </div>

              {user ? (
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" asChild>
                    <Link href="/dashboard">Dashboard</Link>
                  </Button>
                  <Button variant="ghost" asChild>
                    <Link href="/organizations">Organizations</Link>
                  </Button>
                  <Button variant="outline" onClick={handleSignOut}>
                    Sign out
                  </Button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" asChild>
                    <Link href="/auth/login">Sign in</Link>
                  </Button>
                  <Button asChild>
                    <Link href="/auth/signup">Get started</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
