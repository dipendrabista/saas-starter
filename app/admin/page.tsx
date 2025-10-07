/**
 * Admin Dashboard Page
 *
 * Main admin dashboard with user management, role management, and system overview.
 * Fully database-driven with real-time data.
 */

'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, H2, H3, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import {
  Users,
  Shield,
  Key,
  Settings,
  Database,
  BarChart3,
  Activity,
  TrendingUp,
  UserPlus,
  AlertTriangle,
  CheckCircle,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  UserManagement,
  RoleManagement,
  PermissionManagement,
  ProjectConfiguration,
  withAuth,
} from '@/components/auth';
import { useAuth, makeAuthenticatedRequest } from '@/hooks/useAuth';

function AdminDashboardContent() {
  const [activeTab, setActiveTab] = useState('overview');
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  // Real data from database
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalRoles: 0,
    totalPermissions: 0,
    totalProjects: 0,
    systemHealth: 'healthy',
  });

  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchAdminStats();
    }
  }, [isAuthenticated, user]);

  const fetchAdminStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await makeAuthenticatedRequest('/api/admin/stats');
      
      if (response.ok) {
        const data = await response.json();
        setStats(data.data);
        setRecentActivity(data.recentActivity || []);
      } else {
        throw new Error('Failed to fetch admin statistics');
      }
    } catch (error: any) {
      console.error('Error fetching admin stats:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getHealthBadgeVariant = (health: string) => {
    switch (health) {
      case 'healthy':
        return 'default';
      case 'warning':
        return 'secondary';
      case 'critical':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4 text-blue-600" />;
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <P>Loading admin dashboard...</P>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <H1 className="text-2xl font-bold text-destructive mb-4">
          Authentication Required
        </H1>
        <P className="text-muted-foreground">
          Please log in to access the admin dashboard.
        </P>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <H1 className="text-2xl font-bold text-destructive mb-4">
          Error Loading Dashboard
        </H1>
        <P className="text-muted-foreground mb-4">{error}</P>
        <Button onClick={fetchAdminStats}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <H1 className="text-3xl font-bold">Admin Dashboard</H1>
          <P className="text-muted-foreground">
            Manage users, roles, permissions, and system configuration
          </P>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="flex items-center space-x-1">
            <Database className="h-3 w-3" />
            <span>Database Driven</span>
          </Badge>
          <Badge variant={getHealthBadgeVariant(stats.systemHealth)}>
            {stats.systemHealth}
          </Badge>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'users', label: 'Users', icon: Users },
          { id: 'roles', label: 'Roles', icon: Shield },
          { id: 'permissions', label: 'Permissions', icon: Key },
          { id: 'projects', label: 'Projects', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors',
                activeTab === tab.id
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <P className="text-xs text-muted-foreground">
                  {stats.activeUsers} active users
                </P>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Roles</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalRoles}</div>
                <P className="text-xs text-muted-foreground">
                  System roles defined
                </P>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Permissions</CardTitle>
                <Key className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalPermissions}</div>
                <P className="text-xs text-muted-foreground">
                  Available permissions
                </P>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Projects</CardTitle>
                <Settings className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalProjects}</div>
                <P className="text-xs text-muted-foreground">
                  Active projects
                </P>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Recent Activity</span>
              </CardTitle>
              <CardDescription>
                Latest system activities and user actions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recentActivity.length > 0 ? (
                <div className="space-y-4">
                  {recentActivity.map((activity: any) => (
                    <div
                      key={activity.id}
                      className="flex items-center space-x-4 p-3 rounded-lg border"
                    >
                      {getActivityIcon(activity.type)}
                      <div className="flex-1 min-w-0">
                        <P className="text-sm font-medium">{activity.action}</P>
                        <P className="text-xs text-muted-foreground">
                          {activity.user} • {activity.time}
                        </P>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <P className="text-muted-foreground">No recent activity</P>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Other Tabs */}
      {activeTab === 'users' && <UserManagement />}
      {activeTab === 'roles' && <RoleManagement />}
      {activeTab === 'permissions' && <PermissionManagement />}
      {activeTab === 'projects' && <ProjectConfiguration />}
    </div>
  );
}

// Export the component wrapped with authentication
export default withAuth(AdminDashboardContent, {
  requiredRole: 'ADMIN',
  fallback: (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <H1 className="text-xl font-semibold mb-2">Access Denied</H1>
        <P className="text-muted-foreground">
          You need admin privileges to access this page.
        </P>
      </div>
    </div>
  ),
});