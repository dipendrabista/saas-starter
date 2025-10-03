'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Settings,
  BarChart3,
  FileText,
  Bell,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Shield,
  Key,
  User,
  CreditCard,
  Palette,
  Home,
  LogOut,
  Building2,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { ColorPicker } from '@/components/common/ColorPicker';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';

const navigation = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Subscription', href: '/subscription', icon: CreditCard },
  { name: 'User Management', href: '/admin/users', icon: Users },
  { name: 'Role Management', href: '/admin/roles', icon: Shield },
  { name: 'Permission Management', href: '/admin/permissions', icon: Key },
  { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
  { name: 'Documents', href: '/dashboard/documents', icon: FileText },
  { name: 'Notifications', href: '/dashboard/notifications', icon: Bell },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  { name: 'Help', href: '/dashboard/help', icon: HelpCircle },
];

const adminNavigation = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Admin Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'User Management', href: '/admin/users', icon: Users },
  { name: 'Role Management', href: '/admin/roles', icon: Shield },
  { name: 'Permission Management', href: '/admin/permissions', icon: Key },
  { name: 'File Management', href: '/admin/files', icon: FileText },
  { name: 'System Settings', href: '/admin/settings', icon: Settings },
  { name: 'Audit Logs', href: '/admin/audit-logs', icon: BarChart3 },
  { name: 'Notifications', href: '/admin/notifications', icon: Bell },
];

const superAdminNavigation = [
  { name: 'Super Admin', href: '/super-admin', icon: Building2 },
  { name: 'Tenant Management', href: '/super-admin/tenants', icon: Building2 },
  { name: 'Audit Logs', href: '/super-admin/audit-logs', icon: BarChart3 },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const { colorScheme, setColorScheme } = useTheme();
  const { user } = useAuth();

  // Determine which navigation to show based on current path and user role
  const isAdminPath = pathname.startsWith('/admin');
  const isSuperAdminPath = pathname.startsWith('/super-admin');

  // If user is super admin, show only super admin navigation
  const currentNavigation = isSuperAdminPath
    ? superAdminNavigation
    : isAdminPath
      ? adminNavigation
      : user?.role === 'SUPER_ADMIN'
        ? superAdminNavigation
        : navigation;

  return (
    <div
      className={cn(
        'flex h-full flex-col border-r bg-background transition-all duration-300',
        isCollapsed ? 'w-16' : 'w-64',
        className
      )}
    >
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b px-4">
        {!isCollapsed && (
          <Link href="/dashboard" className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <span className="text-lg font-bold text-primary-foreground">
                S
              </span>
            </div>
            <span className="text-xl font-bold">Dashboard</span>
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="h-8 w-8"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
          <span className="sr-only">Toggle sidebar</span>
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {currentNavigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                isCollapsed && 'justify-center'
              )}
            >
              <item.icon className={cn('h-5 w-5', !isCollapsed && 'mr-3')} />
              {!isCollapsed && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ColorPicker
              currentScheme={colorScheme}
              onColorChange={setColorScheme}
            />
            <ThemeToggle />
          </div>
          {!isCollapsed && (
            <div className="rounded-lg bg-muted p-3">
              <p className="text-xs font-medium text-muted-foreground">
                Need help?
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Check our documentation or contact support.
              </p>
              <Button variant="outline" size="sm" className="mt-2 w-full">
                Get Help
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
