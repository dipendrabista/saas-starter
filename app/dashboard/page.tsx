/**
 * Dashboard Page
 *
 * Main dashboard with 100% database-driven permission checks
 */

'use client';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { MemberDashboard } from '@/components/dashboard/MemberDashboard';
import { AdminDashboard } from '@/components/dashboard/AdminDashboard';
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
  const { hasPermission, loading: permissionsLoading } = usePermissions();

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

  if (hasPermission('dashboard:view_member')) {
    return <MemberDashboard />;
  }

  // ✅ Database-driven: Basic dashboard for users with 'dashboard:view' permission
  if (hasPermission('dashboard:view')) {
    return <EnhancedDashboard />;
  }

  // No dashboard access
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-muted-foreground mb-2">
          No Dashboard Access
        </h2>
        <p className="text-muted-foreground">
          You don't have permission to view any dashboard.
        </p>
      </div>
    </div>
  );
}
