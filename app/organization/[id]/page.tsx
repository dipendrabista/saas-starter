'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions, useOrganizationPermissions } from '@/hooks/usePermissions';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Label } from '@/components/common/Label';
import { H1, H2, H3, P, Lead } from '@/components/common/Typography';
import {
  Building2,
  Users,
  Mail,
  Settings,
  Plus,
  Calendar,
  Globe,
  Edit,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { makeAuthenticatedRequest } from '@/hooks/useAuth';
import { getRoleDisplayName } from '@/lib/constants/roles';
import { logger } from '@/lib/logger';

interface Organization {
  id: string;
  name: string;
  description: string | null;
  logo: string | null;
  website: string | null;
  slug: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  tenant: {
    id: string;
    name: string;
    slug: string;
  } | null;
  members: Array<{
    id: string;
    name: string | null;
    email: string;
    role: string;
    joinedAt: string;
  }>;
  pendingInvites: Array<{
    id: string;
    email: string;
    role: string;
    expiresAt: string;
    createdAt: string;
  }>;
}

export default function OrganizationDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const orgPerms = useOrganizationPermissions();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const organizationId = params.id as string;

  useEffect(() => {
    fetchOrganization();
  }, [organizationId]);

  const fetchOrganization = async () => {
    try {
      setLoading(true);
      const response = await makeAuthenticatedRequest(
        `/api/organizations/${organizationId}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch organization');
      }

      const result = await response.json();
      setOrganization(result.data);
    } catch (error: unknown) {
      logger.error('Error fetching organization:', error as Error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteOrganization = async () => {
    if (!organization) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${organization.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      const response = await makeAuthenticatedRequest(
        `/api/organizations/${organizationId}`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        throw new Error('Failed to delete organization');
      }

      const result = await response.json();

      if (result.success) {
        // Redirect to organizations list after successful deletion
        router.push('/organizations');
      } else {
        throw new Error(result.error || 'Failed to delete organization');
      }
    } catch (error: unknown) {
      logger.error('Error deleting organization:', error as Error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'destructive';
      case 'tenant_admin':
        return 'default';
      case 'organization_manager':
        return 'secondary';
      case 'member':
        return 'outline';
      case 'viewer':
        return 'secondary';
      case 'guest':
        return 'outline';
      default:
        return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-muted rounded" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !organization) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <H1 className="text-destructive mb-4">Error</H1>
            <P className="text-muted-foreground mb-4">
              {error || 'Organization not found'}
            </P>
            <Button onClick={() => router.back()}>Go Back</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
              {organization.logo ? (
                <img
                  src={organization.logo}
                  alt={organization.name}
                  className="h-8 w-8 rounded-lg object-cover"
                />
              ) : (
                <Building2 className="h-6 w-6 text-primary-foreground" />
              )}
            </div>
            <div>
              <H1 className="mb-2">{organization.name}</H1>
              <P className="text-muted-foreground">
                Created on {formatDate(organization.createdAt)}
              </P>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {orgPerms.canUpdateSettings && (
              <Button
                variant="outline"
                onClick={() =>
                  router.push(`/organization/${organizationId}/settings`)
                }
              >
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            )}
            {orgPerms.canManageTeams && (
              <Button
                onClick={() =>
                  router.push(`/organization/${organizationId}/team`)
                }
              >
                <Users className="h-4 w-4 mr-2" />
                Manage Team
              </Button>
            )}
            {orgPerms.canDeleteOrganization && (
              <Button
                variant="destructive"
                onClick={deleteOrganization}
                disabled={loading}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Organization
              </Button>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {organization.members.length}
                  </p>
                  <p className="text-sm text-muted-foreground">Team Members</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="h-10 w-10 rounded-lg bg-orange-100 dark:bg-orange-900 flex items-center justify-center">
                  <Mail className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {organization.pendingInvites.length}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Pending Invites
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {Math.floor(
                      (Date.now() -
                        new Date(organization.createdAt).getTime()) /
                        (1000 * 60 * 60 * 24)
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground">Days Active</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Organization Details */}
          <Card>
            <CardHeader>
              <CardTitle>Organization Details</CardTitle>
              <CardDescription>
                Basic information about your organization
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Name
                </Label>
                <p className="text-sm font-medium">{organization.name}</p>
              </div>

              {organization.description && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Description
                  </Label>
                  <p className="text-sm">{organization.description}</p>
                </div>
              )}

              {organization.website && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Website
                  </Label>
                  <p className="text-sm">
                    <a
                      href={organization.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline flex items-center"
                    >
                      <Globe className="h-4 w-4 mr-1" />
                      {organization.website}
                    </a>
                  </p>
                </div>
              )}

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Slug
                </Label>
                <p className="text-sm font-mono bg-muted px-2 py-1 rounded">
                  {organization.slug}
                </p>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Status
                </Label>
                <div className="mt-2">
                  <Badge
                    variant={organization.isActive ? 'default' : 'secondary'}
                  >
                    {organization.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Team Members */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Team Members</CardTitle>
                  <CardDescription>
                    Recent team members and their roles
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    router.push(`/organization/${organizationId}/team`)
                  }
                >
                  View All
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {organization.members.length === 0 ? (
                <div className="text-center py-6">
                  <Users className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No team members yet
                  </p>
                  {orgPerms.canInviteMembers && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() =>
                        router.push(`/organization/${organizationId}/team`)
                      }
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Invite Members
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {organization.members.slice(0, 5).map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                          <span className="text-xs font-medium">
                            {member.name?.charAt(0)?.toUpperCase() ||
                              member.email.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {member.name || 'Unknown User'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {member.email}
                          </p>
                        </div>
                      </div>
                      <Badge variant={getRoleBadgeVariant(member.role)}>
                        {getRoleDisplayName(member.role)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Pending Invites */}
        {organization.pendingInvites.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Pending Invitations</CardTitle>
              <CardDescription>
                Team members who haven't accepted their invitations yet
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {organization.pendingInvites.map((invite) => (
                  <div
                    key={invite.id}
                    className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{invite.email}</p>
                        <p className="text-xs text-muted-foreground">
                          Invited {formatDate(invite.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">{getRoleDisplayName(invite.role)}</Badge>
                      <Badge variant="secondary">
                        Expires {formatDate(invite.expiresAt)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
