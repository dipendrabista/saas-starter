'use client';

import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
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
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export function MemberDashboard() {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const { currentOrganization } = useOrganization();
  const router = useRouter();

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
      case 'member':
        return 'outline';
      default:
        return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <H1 className="text-3xl font-bold text-foreground">
            {getGreeting()}, {user?.name || 'Member'}!
          </H1>
          <Lead className="text-muted-foreground mt-2">
            Welcome to your personalized dashboard
          </Lead>
          {/* Tenant Information */}
          {user?.tenant && (
            <div className="flex items-center gap-2 mt-4">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Working in:{' '}
                <span className="font-medium text-foreground">
                  {user.tenant.name}
                </span>
              </span>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <RoleBadge role={user?.role || 'member'} showIcon={true} />
        </div>
      </div>

      {/* My Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>My Organizations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">1</div>
            <P className="text-xs text-muted-foreground mt-2">
              Active memberships
            </P>
          </CardContent>
        </Card>

        {hasPermission('project:read') && (
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>My Projects</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">0</div>
              <P className="text-xs text-muted-foreground mt-2">
                Assigned projects
              </P>
            </CardContent>
          </Card>
        )}

        {hasPermission('file:read') && (
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>My Files</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">0</div>
              <P className="text-xs text-muted-foreground mt-2">
                Uploaded files
              </P>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Recent Activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">0</div>
            <P className="text-xs text-muted-foreground mt-2">This week</P>
          </CardContent>
        </Card>
      </div>

      {/* ✅ Database-driven: Organization Information - Based on permissions */}
      {hasPermission('organization:view_own') && currentOrganization && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Organization Information
            </CardTitle>
            <CardDescription>
              Your organization details and contact information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground">
                  Organization Name
                </h4>
                <p className="text-sm text-muted-foreground">
                  {currentOrganization.name}
                </p>
              </div>

              {currentOrganization.description && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-foreground">
                    Description
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {currentOrganization.description}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground">Created</h4>
                <p className="text-sm text-muted-foreground">
                  {new Date(currentOrganization.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground">
                  Your Role
                </h4>
                <Badge variant={getRoleBadgeVariant(user?.role || 'member')}>
                  {user?.role || 'member'}
                </Badge>
              </div>

              {currentOrganization.description && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-foreground">
                    Features
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="text-xs">
                      Organization Management
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      Team Collaboration
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      Project Tracking
                    </Badge>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Organization Info */}
      {currentOrganization && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="h-5 w-5" />
              <span>Current Organization</span>
            </CardTitle>
            <CardDescription>
              You are currently working in this organization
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
              <Button
                variant="outline"
                onClick={() =>
                  router.push(`/organization/${currentOrganization.id}`)
                }
              >
                View Organization
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Your Role</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {user?.role || 'member'}
            </div>
            <P className="text-xs text-muted-foreground">
              In {currentOrganization?.name || 'organization'}
            </P>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Joined</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {currentOrganization?.joinedAt
                ? new Date(currentOrganization.joinedAt).toLocaleDateString(
                    'en-US',
                    { month: 'short', day: 'numeric' }
                  )
                : 'N/A'}
            </div>
            <P className="text-xs text-muted-foreground">
              {currentOrganization?.joinedAt
                ? new Date(currentOrganization.joinedAt).getFullYear()
                : 'Unknown'}
            </P>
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

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">Active</div>
            <P className="text-xs text-muted-foreground">
              {user?.isActive ? 'Account active' : 'Account inactive'}
            </P>
          </CardContent>
        </Card>
      </div>

      {/* Available Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Your Activities</span>
            </CardTitle>
            <CardDescription>
              View your recent activities and contributions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-4 rounded-lg border">
                <div className="h-2 w-2 bg-green-500/100 rounded-full" />
                <div className="flex-1">
                  <P className="text-sm font-medium">Logged in successfully</P>
                  <P className="text-xs text-muted-foreground">Just now</P>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 rounded-lg border">
                <div className="h-2 w-2 bg-blue-500/100 rounded-full" />
                <div className="flex-1">
                  <P className="text-sm font-medium">Joined organization</P>
                  <P className="text-xs text-muted-foreground">
                    {currentOrganization?.joinedAt
                      ? new Date(
                          currentOrganization.joinedAt
                        ).toLocaleDateString()
                      : 'Recently'}
                  </P>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>Quick Actions</span>
            </CardTitle>
            <CardDescription>Common tasks you can perform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push('/profile')}
              >
                <User className="h-4 w-4 mr-2" />
                Update Profile
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push('/settings')}
              >
                <Settings className="h-4 w-4 mr-2" />
                Account Settings
              </Button>
              {currentOrganization && (
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() =>
                    router.push(`/organization/${currentOrganization.id}`)
                  }
                >
                  <Building2 className="h-4 w-4 mr-2" />
                  View Organization
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Information Card */}
      <Card className="border-blue-200 bg-blue-500/10/50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-blue-900">
            <Bell className="h-5 w-5" />
            <span>Member Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-blue-800">
            <P className="text-sm">
              As a <strong>{user?.role || 'member'}</strong>, you have access
              to:
            </P>
            <ul className="text-sm space-y-1 ml-4">
              <li>• View organization information</li>
              <li>• Update your personal profile</li>
              <li>• Access organization resources</li>
              <li>• View your activity history</li>
            </ul>
            <P className="text-sm mt-4">
              For administrative tasks like organization settings, tenant
              management, or subscription changes, please contact your
              organization owner or admin.
            </P>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
