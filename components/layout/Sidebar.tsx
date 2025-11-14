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
  Key,
  User,
  CreditCard,
  Palette,
  Home,
  LogOut,
  Building2,
  BookOpen,
  Search,
  Wrench,
  ToggleLeft,
  Sparkles,
  Activity,
  CheckSquare,
  FlaskConical,
  Brain,
  Zap,
  Upload,
  MessageCircle,
  Calendar,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';

// Member/User navigation (limited access)
const memberNavigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Onboarding', href: '/onboarding', icon: Sparkles },
  { name: 'Organizations', href: '/organizations', icon: Building2 },
];

// Organization Manager navigation (moderate access)
const managerNavigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Onboarding', href: '/onboarding', icon: Sparkles },
  {
    name: 'Permissions Explorer',
    href: '/admin/rbac/permissions-explorer',
    icon: Search,
  },
  { name: 'Organizations', href: '/organizations', icon: Building2 },
  { name: 'Audit Logs', href: '/audit', icon: FileText },
];

// Admin/Owner navigation (full access)
const adminNavigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Onboarding', href: '/onboarding', icon: Sparkles },
  { name: 'Modal Wizard Demo', href: '/modal-wizard-demo', icon: Zap },
  { name: 'File Management Demo', href: '/file-management-demo', icon: Upload },
  { name: 'Calendar & Scheduling Demo', href: '/calendar-scheduling-demo', icon: Calendar },
  { name: 'UI Components Demo', href: '/ui-components-demo', icon: Palette },
  { name: 'Tenant Settings', href: '/tenant/settings', icon: Settings },
  { name: 'Organizations', href: '/organizations', icon: Building2 },
  { name: 'RBAC Management', href: '/admin/rbac', icon: Key },
  { name: 'Feature Flags', href: '/admin/feature-flags', icon: ToggleLeft },
  { name: 'Maintenance Mode', href: '/admin/maintenance', icon: Wrench },
  { name: 'Audit Logs', href: '/audit', icon: FileText },
  { name: 'Subscription', href: '/subscription', icon: CreditCard },
  {
    name: 'Permissions Explorer',
    href: '/admin/rbac/permissions-explorer',
    icon: Search,
  },
];

// Super Admin navigation (full system access)
const superAdminNavigation = [
  { name: 'Super Admin', href: '/super-admin', icon: Building2 },
  { name: 'Onboarding', href: '/onboarding', icon: Sparkles },
  { name: 'Modal Wizard Demo', href: '/modal-wizard-demo', icon: Zap },
  { name: 'File Management Demo', href: '/file-management-demo', icon: Upload },
  { name: 'Calendar & Scheduling Demo', href: '/calendar-scheduling-demo', icon: Calendar },
  { name: 'UI Components Demo', href: '/ui-components-demo', icon: Palette },
  {
    name: 'Communication Demo',
    href: '/communication-demo',
    icon: MessageCircle,
  },

  { name: 'Tenant Management', href: '/super-admin/tenants', icon: Building2 },
  { name: 'RBAC Management', href: '/admin/rbac', icon: Key },
  { name: 'Feature Flags', href: '/admin/feature-flags', icon: ToggleLeft },
  { name: 'Maintenance Mode', href: '/admin/maintenance', icon: Wrench },
  {
    name: 'Permissions Explorer',
    href: '/admin/rbac/permissions-explorer',
    icon: Search,
  },
  { name: 'Audit Logs', href: '/audit', icon: FileText },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const { user } = useAuth();
  const { hasPermission } = usePermissions();

  // Determine which navigation to show based on user role and permissions
  const getNavigationForRole = () => {
    if (!user) return memberNavigation;

    let baseNavigation;
    switch (user.role) {
      case 'super_admin':
        baseNavigation = superAdminNavigation;
        break;
      case 'tenant_admin':
        baseNavigation = adminNavigation;
        break;
      case 'organization_manager':
        baseNavigation = managerNavigation;
        break;
      case 'member':
      case 'viewer':
      case 'guest':
      case 'user':
      default:
        baseNavigation = memberNavigation;
        break;
    }

    // Filter navigation items based on permissions
    return baseNavigation.filter(item => {
      // Special permission checks for specific items
      if (item.href === '/admin/maintenance') {
        return hasPermission('admin:maintenance_view');
      }
      if (item.href === '/admin/rbac') {
        return hasPermission('rbac:view');
      }
      if (item.href === '/audit') {
        return hasPermission('audit:read');
      }
      if (item.href === '/tenant/settings') {
        return hasPermission('tenant:update');
      }
      if (item.href === '/subscription') {
        return hasPermission('subscription:read');
      }
      if (item.href === '/admin/rbac/permissions-explorer') {
        return hasPermission('rbac:view');
      }
      if (item.href === '/admin/feature-flags') {
        return hasPermission('admin:feature_flags_view');
      }
      if (item.href === '/super-admin') {
        return hasPermission('admin:super_access');
      }
      if (item.href === '/super-admin/tenants') {
        return hasPermission('tenant:manage');
      }
      
      // Default: show all other items
      return true;
    });
  };

  const currentNavigation = getNavigationForRole();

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
            <span className="text-xl font-bold text-foreground">Dashboard</span>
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
        {!isCollapsed && (
          <div className="rounded-lg bg-muted p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Need help?
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Check our documentation or contact support.
            </p>
            <Button variant="outline" size="sm" className="mt-2 w-full">
              Get Help
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
