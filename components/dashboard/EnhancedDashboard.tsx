/**
 * Enhanced Dashboard Component
 *
 * Database-driven dashboard with real-time data, analytics, and modern UI
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { useTenant } from '@/hooks/useTenant';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { H1, H2, H3, P } from '@/components/common/Typography';
import {
  Users,
  TrendingUp,
  DollarSign,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  Globe,
  Calendar,
  Clock,
  BarChart3,
  PieChart,
  Target,
  Zap,
  Shield,
  Star,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Download,
  Settings,
  Bell,
  Mail,
  FileText,
  Database,
  Server,
  Cpu,
  HardDrive,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import dynamic from 'next/dynamic';
import { logger } from '@/lib/logger';

// Lazy load chart components
const RevenueChart = dynamic(
  () =>
    import('@/components/dashboard/EnhancedRevenueChart').then((mod) => ({
      default: mod.EnhancedRevenueChart,
    })),
  {
    loading: () => <div className="h-64 animate-pulse rounded-lg bg-muted" />,
    ssr: false,
  }
);

interface DashboardStats {
  users: {
    total: number;
    active: number;
    new: number;
    growth: number;
  };
  revenue: {
    total: number;
    monthly: number;
    growth: number;
    target: number;
  };
  subscriptions: {
    total: number;
    active: number;
    churn: number;
    growth: number;
  };
  system: {
    uptime: number;
    performance: number;
    storage: number;
    bandwidth: number;
  };
}

interface RecentActivity {
  id: string;
  type: 'user' | 'subscription' | 'system' | 'security';
  action: string;
  description: string;
  timestamp: string;
  user?: string;
  status: 'success' | 'warning' | 'error' | 'info';
}

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  href: string;
  color: string;
  enabled: boolean;
}

export function EnhancedDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const { tenant } = useTenant();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // ✅ Database-driven: Quick actions based on user permissions
  const getQuickActions = (): QuickAction[] => {
    const baseActions: QuickAction[] = [
      {
        id: 'profile',
        title: 'Update Profile',
        description: 'Manage your personal information',
        icon: Users,
        href: '/profile',
        color: 'blue',
        enabled: true,
      },
      {
        id: 'subscription',
        title: 'Manage Subscription',
        description: 'View and update your plan',
        icon: DollarSign,
        href: '/subscription',
        color: 'green',
        enabled: true,
      },
      {
        id: 'settings',
        title: 'Account Settings',
        description: 'Configure your preferences',
        icon: Settings,
        href: '/dashboard/settings',
        color: 'gray',
        enabled: true,
      },
    ];

    // ✅ Database-driven: Admin and Super Admin actions based on permissions
    if (hasPermission('user:read') || hasPermission('admin:access')) {
      baseActions.push(
        {
          id: 'users',
          title: 'Manage Users',
          description: 'Add, edit, or remove users',
          icon: Users,
          href: '/admin/users',
          color: 'purple',
          enabled: true,
        },
        {
          id: 'analytics',
          title: 'View Analytics',
          description: 'Detailed performance metrics',
          icon: BarChart3,
          href: '/dashboard/analytics',
          color: 'orange',
          enabled: true,
        }
      );
    }

    // ✅ Database-driven: Super Admin only actions
    if (
      hasPermission('admin:super_access') ||
      hasPermission('tenant_management:read')
    ) {
      baseActions.push({
        id: 'tenants',
        title: 'Manage Tenants',
        description: 'Oversee all organizations',
        icon: Building2,
        href: '/super-admin/tenants',
        color: 'red',
        enabled: true,
      });
    }

    return baseActions;
  };

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const accessToken = localStorage.getItem('access_token');
      logger.info(
        'EnhancedDashboard - Fetching stats with token:',
        accessToken ? `${accessToken.substring(0, 20)}...` : 'NO TOKEN FOUND'
      );

      const response = await fetch('/api/dashboard/stats', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const result = await response.json();

      if (result.success) {
        setStats(result.stats);
        setRecentActivity(result.recentActivity || []);
        setLastUpdated(new Date());
      } else {
        setError(result.error || 'Failed to fetch dashboard data');
      }
    } catch (err) {
      setError('Failed to fetch dashboard data');
      logger.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Set up auto-refresh every 5 minutes
    const interval = setInterval(fetchDashboardData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [tenant?.id]);

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Format percentage
  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-600 dark:text-green-400 bg-green-500/100/20';
      case 'warning':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-500/100/20';
      case 'error':
        return 'text-red-600 dark:text-red-400 bg-red-500/100/20';
      default:
        return 'text-blue-600 dark:text-blue-400 bg-blue-500/20';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return CheckCircle;
      case 'warning':
        return AlertTriangle;
      case 'error':
        return XCircle;
      default:
        return Activity;
    }
  };

  if (loading && !stats) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="h-8 w-48 bg-muted rounded animate-pulse mb-2"></div>
            <div className="h-4 w-64 bg-muted rounded animate-pulse"></div>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-32 bg-muted rounded-lg animate-pulse"
            ></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <H1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Welcome back, {user?.name || 'User'}!
          </H1>
          <P className="text-muted-foreground mt-2">
            Here's what's happening with {tenant?.name || 'your organization'}{' '}
            today.
          </P>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchDashboardData}
            disabled={loading}
          >
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer group"
          onClick={() => router.push('/organizations')}
        >
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Building2 className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-semibold">Organizations</h3>
                <p className="text-sm text-muted-foreground">
                  Manage your teams
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-md transition-shadow cursor-pointer group"
          onClick={() => router.push('/organizations')}
        >
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Users className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold">Team Management</h3>
                <p className="text-sm text-muted-foreground">
                  Invite and manage members
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-md transition-shadow cursor-pointer group"
          onClick={() => router.push('/settings')}
        >
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Settings className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold">Settings</h3>
                <p className="text-sm text-muted-foreground">
                  Configure preferences
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Error State */}
      {error && (
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-destructive" />
              <P className="text-destructive">{error}</P>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Users Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {stats.users.total.toLocaleString()}
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                {stats.users.growth >= 0 ? (
                  <ArrowUpRight className="h-3 w-3 text-green-600 dark:text-green-400 mr-1" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 text-red-600 dark:text-red-400 mr-1" />
                )}
                <span
                  className={cn(
                    stats.users.growth >= 0
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  )}
                >
                  {formatPercentage(stats.users.growth)} from last month
                </span>
              </div>
              <div className="mt-2">
                <Badge variant="secondary" className="text-xs">
                  {stats.users.active} active
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Revenue Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Monthly Revenue
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {formatCurrency(stats.revenue.monthly)}
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                {stats.revenue.growth >= 0 ? (
                  <ArrowUpRight className="h-3 w-3 text-green-600 dark:text-green-400 mr-1" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 text-red-600 dark:text-red-400 mr-1" />
                )}
                <span
                  className={cn(
                    stats.revenue.growth >= 0
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  )}
                >
                  {formatPercentage(stats.revenue.growth)} from last month
                </span>
              </div>
              <div className="mt-2">
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{
                      width: `${Math.min((stats.revenue.monthly / stats.revenue.target) * 100, 100)}%`,
                    }}
                  ></div>
                </div>
                <P className="text-xs text-muted-foreground mt-2">
                  {formatCurrency(stats.revenue.monthly)} of{' '}
                  {formatCurrency(stats.revenue.target)} target
                </P>
              </div>
            </CardContent>
          </Card>

          {/* Subscriptions Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Subscriptions
              </CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {stats.subscriptions.active.toLocaleString()}
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                {stats.subscriptions.growth >= 0 ? (
                  <ArrowUpRight className="h-3 w-3 text-green-600 dark:text-green-400 mr-1" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 text-red-600 dark:text-red-400 mr-1" />
                )}
                <span
                  className={cn(
                    stats.subscriptions.growth >= 0
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  )}
                >
                  {formatPercentage(stats.subscriptions.growth)} from last month
                </span>
              </div>
              <div className="mt-2">
                <Badge variant="outline" className="text-xs">
                  {stats.subscriptions.churn}% churn rate
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* System Health Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                System Health
              </CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {stats.system.uptime.toFixed(1)}%
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                <CheckCircle className="h-3 w-3 text-green-600 dark:text-green-400 mr-1" />
                <span className="text-green-600 dark:text-green-400">
                  All systems operational
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <Cpu className="h-3 w-3" />
                  <span>{stats.system.performance}% CPU</span>
                </div>
                <div className="flex items-center gap-2">
                  <HardDrive className="h-3 w-3" />
                  <span>{stats.system.storage}% Storage</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
            <CardDescription>
              Track your revenue performance and growth metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart />
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates and system events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length > 0 ? (
                recentActivity.slice(0, 5).map((activity) => {
                  const StatusIcon = getStatusIcon(activity.status);
                  return (
                    <div
                      key={activity.id}
                      className="flex items-start space-x-3"
                    >
                      <div
                        className={cn(
                          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
                          getStatusColor(activity.status)
                        )}
                      >
                        <StatusIcon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <P className="text-sm font-medium truncate">
                          {activity.action}
                        </P>
                        <P className="text-xs text-muted-foreground">
                          {activity.description}
                        </P>
                        <div className="flex items-center gap-2 mt-2">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {new Date(activity.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <P className="text-muted-foreground">No recent activity</P>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common tasks and shortcuts for your workflow
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {getQuickActions().map((action) => {
              const Icon = action.icon;
              return (
                <Button
                  key={action.id}
                  variant="outline"
                  className="h-auto p-4 flex flex-col items-start space-y-2 hover:shadow-md transition-all"
                  onClick={() => (window.location.href = action.href)}
                  disabled={!action.enabled}
                >
                  <div className="flex items-center space-x-2">
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{action.title}</span>
                  </div>
                  <P className="text-xs text-muted-foreground text-left">
                    {action.description}
                  </P>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="text-center text-sm text-muted-foreground">
        Last updated: {lastUpdated.toLocaleString()}
      </div>
    </div>
  );
}
