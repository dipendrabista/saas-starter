/**
 * Admin Dashboard Page
 *
 * Main admin dashboard with user management, role management, and system overview.
 * Copy this file to your new project for admin functionality.
 */

'use client';

import { useState } from 'react';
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
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  UserManagement,
  RoleManagement,
  PermissionManagement,
  ProjectConfiguration,
  withAuth,
} from '@/components/auth';

function AdminDashboardContent() {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data - replace with real data from your API
  const stats = {
    totalUsers: 1247,
    activeUsers: 1089,
    totalRoles: 12,
    totalPermissions: 45,
    totalProjects: 8,
    systemHealth: 'healthy',
  };

  const recentActivity = [
    {
      id: 1,
      action: 'User created',
      user: 'john@example.com',
      time: '2 minutes ago',
      type: 'success',
    },
    {
      id: 2,
      action: 'Role updated',
      user: 'admin@example.com',
      time: '5 minutes ago',
      type: 'info',
    },
    {
      id: 3,
      action: 'Permission granted',
      user: 'manager@example.com',
      time: '10 minutes ago',
      type: 'success',
    },
    {
      id: 4,
      action: 'Failed login attempt',
      user: 'unknown@example.com',
      time: '15 minutes ago',
      type: 'warning',
    },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'roles', label: 'Roles', icon: Shield },
    { id: 'permissions', label: 'Permissions', icon: Key },
    { id: 'projects', label: 'Projects', icon: Database },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Users className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <P className="text-sm text-muted-foreground">
                        Total Users
                      </P>
                      <H3 className="text-2xl font-bold">
                        {stats.totalUsers.toLocaleString()}
                      </H3>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-green-500/10 rounded-lg">
                      <Activity className="h-6 w-6 text-green-500" />
                    </div>
                    <div>
                      <P className="text-sm text-muted-foreground">
                        Active Users
                      </P>
                      <H3 className="text-2xl font-bold">
                        {stats.activeUsers.toLocaleString()}
                      </H3>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-secondary/10 rounded-lg">
                      <Shield className="h-6 w-6 text-secondary" />
                    </div>
                    <div>
                      <P className="text-sm text-muted-foreground">Roles</P>
                      <H3 className="text-2xl font-bold">{stats.totalRoles}</H3>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-orange-500/10 rounded-lg">
                      <Key className="h-6 w-6 text-orange-500" />
                    </div>
                    <div>
                      <P className="text-sm text-muted-foreground">
                        Permissions
                      </P>
                      <H3 className="text-2xl font-bold">
                        {stats.totalPermissions}
                      </H3>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* System Health */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="h-5 w-5 mr-2" />
                  System Health
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="font-medium">All systems operational</span>
                  </div>
                  <Badge variant="default" className="bg-green-500 text-white">
                    Healthy
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  Latest system activities and user actions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={cn(
                            'p-1 rounded-full',
                            activity.type === 'success' &&
                              'bg-green-500/10 text-green-500',
                            activity.type === 'warning' &&
                              'bg-yellow-500/10 text-yellow-500',
                            activity.type === 'info' &&
                              'bg-primary/10 text-primary'
                          )}
                        >
                          {activity.type === 'success' && (
                            <CheckCircle className="h-3 w-3" />
                          )}
                          {activity.type === 'warning' && (
                            <AlertTriangle className="h-3 w-3" />
                          )}
                          {activity.type === 'info' && (
                            <Activity className="h-3 w-3" />
                          )}
                        </div>
                        <div>
                          <P className="font-medium">{activity.action}</P>
                          <P className="text-sm text-muted-foreground">
                            {activity.user}
                          </P>
                        </div>
                      </div>
                      <P className="text-sm text-muted-foreground">
                        {activity.time}
                      </P>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'users':
        return <UserManagement />;

      case 'roles':
        return <RoleManagement />;

      case 'permissions':
        return <PermissionManagement />;

      case 'projects':
        return <ProjectConfiguration />;

      case 'settings':
        return (
          <Card>
            <CardHeader>
              <CardTitle>System Settings</CardTitle>
              <CardDescription>
                Configure system-wide settings and preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <P>Settings panel coming soon...</P>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <H1>Admin Dashboard</H1>
          <P className="text-muted-foreground">
            Manage users, roles, permissions, and system settings
          </P>
        </div>
        <Button>
          <UserPlus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Tabs */}
      <div className="border-b">
        <nav className="flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors',
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="pt-6">{renderTabContent()}</div>
    </div>
  );
}

// Export the component wrapped with authentication
export default withAuth(AdminDashboardContent, {
  requiredRoles: ['admin'],
  fallback: (
    <div className="min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="text-center">
            <Shield className="h-12 w-12 text-destructive mx-auto mb-4" />
            <H3>Access Denied</H3>
            <P>You need admin privileges to access this page.</P>
          </div>
        </CardContent>
      </Card>
    </div>
  ),
});
