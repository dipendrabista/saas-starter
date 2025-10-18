/**
 * Dashboard Page
 *
 * Main dashboard with 100% database-driven permission checks
 */

'use client';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { H2, P } from '@/components/common/Typography';
import { MemberDashboard } from '@/components/dashboard/MemberDashboard';
import { AdminDashboard } from '@/components/dashboard/AdminDashboard';
import { OrganizationManagerDashboard } from '@/components/dashboard/OrganizationManagerDashboard';
import { ViewerDashboard } from '@/components/dashboard/ViewerDashboard';
import { GuestDashboard } from '@/components/dashboard/GuestDashboard';
import dynamic from 'next/dynamic';

// Lazy load the enhanced dashboard component for fallback
const EnhancedDashboard = dynamic(
  () =>
    import('@/components/dashboard/EnhancedDashboard').then((mod) => ({
      default: mod.EnhancedDashboard,
    })),
  {
    loading: () => <div className="h-64 animate-pulse rounded-lg bg-muted" />,
    ssr: false,
  }
);

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const { hasPermission, isLoading: permissionsLoading } = usePermissions();

  if (isLoading || permissionsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // ✅ Database-driven: Redirect super admin to super admin dashboard
  if (hasPermission('dashboard:view_super_admin')) {
    if (typeof window !== 'undefined') {
      window.location.href = '/super-admin';
    }
    return null;
  }

  // ✅ Database-driven: Permission-based dashboard rendering
  if (hasPermission('dashboard:view_admin')) {
    return <AdminDashboard />;
  }

  // Organization Manager gets dedicated dashboard
  if (
    user?.role === 'organization_manager' &&
    hasPermission('dashboard:view_member')
  ) {
    return <OrganizationManagerDashboard />;
  }

  // Member gets member dashboard (only if they have view_member permission)
  if (user?.role === 'member' && hasPermission('dashboard:view_member')) {
    return <MemberDashboard />;
  }

  // Viewer gets read-only dashboard (only if they are viewer role)
  if (user?.role === 'viewer' && hasPermission('dashboard:view')) {
    return <ViewerDashboard />;
  }

  // Guest gets minimal dashboard (only if they are guest role)
  if (user?.role === 'guest') {
    return <GuestDashboard />;
  }

  // Fallback for other roles with basic view permission
  if (hasPermission('dashboard:view')) {
    return <ViewerDashboard />;
  }

  // No dashboard access
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <H2 className="text-muted-foreground mb-2">No Dashboard Access</H2>
        <P>You don't have permission to view any dashboard.</P>
      </div>
    </div>
  );
}
