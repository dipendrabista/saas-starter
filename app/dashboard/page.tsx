/**
 * Dashboard Page
 *
 * Main dashboard with enhanced database-driven components
 */

'use client';

import { useAuth } from '@/hooks/useAuth';
import dynamic from 'next/dynamic';

// Lazy load the enhanced dashboard component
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
  const { user } = useAuth();

  // Redirect super admin to super admin dashboard
  if (user?.role === 'SUPER_ADMIN') {
    if (typeof window !== 'undefined') {
      window.location.href = '/super-admin';
    }
    return null;
  }

  return <EnhancedDashboard />;
}
