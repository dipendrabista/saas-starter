/**
 * Organization Manager Dashboard
 *
 * Dashboard for organization managers showing their organizations,
 * teams, projects, and management capabilities
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationPermissions } from '@/hooks/usePermissions';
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
  Building2,
  Users,
  FolderKanban,
  TrendingUp,
  Plus,
  ArrowRight,
  UserPlus,
  Mail,
  Calendar,
  Activity,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';

interface OrganizationStats {
  id: string;
  name: string;
  membersCount: number;
  projectsCount: number;
  role: string;
}

export function OrganizationManagerDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const orgPerms = useOrganizationPermissions();

  const [organizations, setOrganizations] = useState<OrganizationStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrgs: 0,
    totalMembers: 0,
    totalProjects: 0,
    pendingInvites: 0,
  });

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token');

      const response = await fetch('/api/organizations', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch organizations');

      const data = await response.json();
      const orgs = data.data || [];

      setOrganizations(orgs);

      // Calculate stats
      const totalMembers = orgs.reduce(
        (sum: number, org: any) => sum + (org.membersCount || 0),
        0
      );
      const totalProjects = orgs.reduce(
        (sum: number, org: any) => sum + (org.projectsCount || 0),
        0
      );
      const pendingInvites = orgs.reduce(
        (sum: number, org: any) => sum + (org.pendingInvitesCount || 0),
        0
      );

      setStats({
        totalOrgs: orgs.length,
        totalMembers,
        totalProjects,
        pendingInvites,
      });
    } catch (error) {
      logger.error('Error fetching organizations:', error as Error);
      toast.error('Failed to load organizations');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-muted rounded" />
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
          <H1 className="mb-2">Organization Manager Dashboard</H1>
          <P className="text-muted-foreground">
            Manage your organizations, teams, and projects
          </P>
        </div>
        {orgPerms.canCreateOrganization && (
          <Button onClick={() => router.push('/organizations/create')}>
            <Plus className="w-4 h-4 mr-2" />
            Create Organization
          </Button>
        )}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>My Organizations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-foreground">
                {stats.totalOrgs}
              </div>
              <Building2 className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Team Members</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-foreground">
                {stats.totalMembers}
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active Projects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-foreground">
                {stats.totalProjects}
              </div>
              <FolderKanban className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Pending Invites</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-foreground">
                {stats.pendingInvites}
              </div>
              <Mail className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* My Organizations */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>My Organizations</CardTitle>
              <CardDescription>Organizations you manage</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push('/organizations')}
            >
              View All
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {organizations.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <H3 className="text-muted-foreground mb-2">
                No Organizations Yet
              </H3>
              <P className="text-muted-foreground mb-4">
                Create your first organization to get started
              </P>
              {orgPerms.canCreateOrganization && (
                <Button onClick={() => router.push('/organizations/create')}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Organization
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {organizations.map((org) => (
                <Card
                  key={org.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => router.push(`/organization/${org.id}`)}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg text-foreground">
                      {org.name}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Badge variant="outline">{org.role}</Badge>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          Members
                        </span>
                        <span className="font-medium">{org.membersCount}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground flex items-center gap-2">
                          <FolderKanban className="w-4 h-4" />
                          Projects
                        </span>
                        <span className="font-medium">
                          {org.projectsCount || 0}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {orgPerms.canCreateOrganization && (
          <Card className="cursor-pointer hover:shadow-lg transition-shadow bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <Plus className="w-5 h-5" />
                Create Organization
              </CardTitle>
              <CardDescription>
                Start a new organization and invite team members
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                onClick={() => router.push('/organizations/create')}
              >
                Get Started
              </Button>
            </CardContent>
          </Card>
        )}

        {orgPerms.canInviteMembers && (
          <Card className="cursor-pointer hover:shadow-lg transition-shadow bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-700">
                <UserPlus className="w-5 h-5" />
                Invite Team Members
              </CardTitle>
              <CardDescription>
                Add new members to your organizations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => router.push('/organizations')}
              >
                Manage Teams
              </Button>
            </CardContent>
          </Card>
        )}

        {orgPerms.canViewAnalytics && (
          <Card className="cursor-pointer hover:shadow-lg transition-shadow bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700">
                <Activity className="w-5 h-5" />
                View Analytics
              </CardTitle>
              <CardDescription>
                See organization performance and insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => router.push('/analytics')}
              >
                View Analytics
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
