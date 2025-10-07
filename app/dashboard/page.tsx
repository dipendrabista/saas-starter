/**
 * Dashboard Page
 *
 * Main dashboard with enhanced database-driven components
 */

'use client';

import { useAuth } from '@/hooks/useAuth';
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Redirect super admin to super admin dashboard
  if (user?.role === 'SUPER_ADMIN') {
    if (typeof window !== 'undefined') {
      window.location.href = '/super-admin';
    }
    return null;
  }

  // Role-based dashboard rendering
  if (user?.role === 'MEMBER' || user?.role === 'USER') {
    return <MemberDashboard />;
  }

  if (user?.role === 'ADMIN' || user?.role === 'OWNER') {
    return <AdminDashboard />;
  }

  // Fallback to enhanced dashboard for unknown roles
  return <EnhancedDashboard />;
}
