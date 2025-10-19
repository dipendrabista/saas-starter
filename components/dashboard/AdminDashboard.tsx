'use client';

import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOrganization } from '@/contexts/OrganizationContext';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { H1, H2, P, Lead } from '@/components/common/Typography';
import { RoleBadge } from '@/components/rbac/RoleBadge';
import {
  User,
  Building2,
  Calendar,
  Clock,
  TrendingUp,
  Users,
  FileText,
  Bell,
  Settings,
  BarChart3,
  Shield,
  Crown,
  DollarSign,
  Activity,
  Globe,
  Copy,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { logger } from '@/lib/logger';

export function AdminDashboard() {
  const { user } = useAuth();
  const { currentOrganization } = useOrganization();
  const router = useRouter();

  // Debug logging for dashboard data
  logger.info('AdminDashboard - Data:', {
    user: user
      ? {
          id: user.id,
          email: user.email,
          role: user.role,
          lastLoginAt: user.lastLoginAt,
        }
      : null,
    currentOrganization: currentOrganization
      ? {
          id: currentOrganization.id,
          name: currentOrganization.name,
          role: currentOrganization.role,
          membersCount: currentOrganization.members?.length || 0,
          pendingInvitesCount: currentOrganization.pendingInvites?.length || 0,
        }
      : null,
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'tenant_admin':
        return 'default';
      case 'tenant_admin':
        return 'secondary';
      case 'super_admin':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'tenant_admin':
        return <Crown className="h-4 w-4" />;
      case 'tenant_admin':
        return <Shield className="h-4 w-4" />;
      case 'super_admin':
        return <Shield className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <H1 className="text-3xl font-bold text-foreground">
            {getGreeting()}, {user?.name || 'Admin'}!
          </H1>
          <Lead className="text-muted-foreground mt-2">
            Welcome to your administrative dashboard
          </Lead>
        </div>
        <div className="flex items-center space-x-2">
          <RoleBadge role={user?.role || 'tenant_admin'} showIcon={true} />
        </div>
      </div>

      {/* Organization Info */}
      {currentOrganization ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="h-5 w-5" />
              <span>Current Organization</span>
            </CardTitle>
            <CardDescription>
              Manage your organization settings and team
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <H2 className="text-xl font-semibold">
                  {currentOrganization.name}
                </H2>
                <P className="text-muted-foreground">
                  {currentOrganization.slug}
                </P>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge variant="outline" className="text-xs">
                    {currentOrganization.role}
                  </Badge>
                  {currentOrganization.isDefault && (
                    <Badge variant="secondary" className="text-xs">
                      Default
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    router.push(`/organization/${currentOrganization.id}`)
                  }
                >
                  View Organization
                </Button>
                <Button
                  onClick={() =>
                    router.push(`/organization/${currentOrganization.id}/team`)
                  }
                >
                  <Users className="h-4 w-4 mr-2" />
                  Manage Team
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-orange-200 bg-orange-50/50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-orange-900">
              <Building2 className="h-5 w-5" />
              <span>No Organization Found</span>
            </CardTitle>
            <CardDescription className="text-orange-700">
              You need to create an organization to manage your team
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <P className="text-orange-800">
                It looks like you don't have any organizations yet. Create your
                first organization to start managing your team and projects.
              </P>
              <div className="flex space-x-2">
                <Button
                  onClick={() => router.push('/setup/organization')}
                  className="bg-orange-600 hover:bg-orange-700"
                >
                  <Building2 className="h-4 w-4 mr-2" />
                  Create Organization
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push('/organizations')}
                >
                  View All Organizations
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Your Role</CardTitle>
            {getRoleIcon(currentOrganization?.role || 'member')}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {currentOrganization?.role || 'member'}
            </div>
            <P className="text-xs text-muted-foreground">
              In {currentOrganization?.name || 'organization'}
            </P>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {currentOrganization?.members?.length || 0}
            </div>
            <P className="text-xs text-muted-foreground">Active members</P>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Invites
            </CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {currentOrganization?.pendingInvites?.length || 0}
            </div>
            <P className="text-xs text-muted-foreground">Awaiting response</P>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Active</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {user?.lastLoginAt
                ? new Date(user.lastLoginAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })
                : 'Today'}
            </div>
            <P className="text-xs text-muted-foreground">
              {user?.lastLoginAt
                ? new Date(user.lastLoginAt).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'Just now'}
            </P>
          </CardContent>
        </Card>
      </div>

      {/* Admin Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Team Management</span>
            </CardTitle>
            <CardDescription>
              Manage your organization's team members
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button
                className="w-full justify-start"
                onClick={() => {
                  if (currentOrganization?.id) {
                    router.push(`/organization/${currentOrganization.id}/team`);
                  } else {
                    router.push('/setup/organization');
                  }
                }}
                disabled={!currentOrganization?.id}
              >
                <Users className="h-4 w-4 mr-2" />
                {currentOrganization?.id
                  ? 'Manage Team'
                  : 'Create Organization First'}
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push('/organizations')}
              >
                <Building2 className="h-4 w-4 mr-2" />
                All Organizations
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>Organization Settings</span>
            </CardTitle>
            <CardDescription>Configure your organization</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => {
                  if (currentOrganization?.id) {
                    router.push(`/organization/${currentOrganization.id}`);
                  } else {
                    router.push('/setup/organization');
                  }
                }}
                disabled={!currentOrganization?.id}
              >
                <Building2 className="h-4 w-4 mr-2" />
                {currentOrganization?.id
                  ? 'Organization Details'
                  : 'Create Organization First'}
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push('/tenant/settings')}
              >
                <Shield className="h-4 w-4 mr-2" />
                Tenant Settings
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Analytics & Reports</span>
            </CardTitle>
            <CardDescription>View organization analytics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push('/dashboard')}
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                View Analytics
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push('/admin')}
              >
                <Shield className="h-4 w-4 mr-2" />
                Admin Panel
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Admin Information */}
      <Card className="border-green-200 bg-green-500/10/50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-green-900">
            <Shield className="h-5 w-5" />
            <span>Administrative Access</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-green-800">
            <P className="text-sm">
              As an <strong>{user?.role || 'tenant_admin'}</strong>, you have access
              to:
            </P>
            <ul className="text-sm space-y-1 ml-4">
              <li>• Manage team members and invitations</li>
              <li>• Configure organization settings</li>
              <li>• Access tenant management</li>
              <li>• View analytics and reports</li>
              <li>• Manage subscriptions and billing</li>
              <li>• Access admin panel features</li>
            </ul>
            <P className="text-sm mt-4">
              Use the quick actions above to access administrative features.
            </P>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
