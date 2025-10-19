'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Label } from '@/components/common/Label';
import { Badge } from '@/components/common/Badge';
import { DataTable } from '@/components/common/DataTable';
import { H1, H2, P } from '@/components/common/Typography';
import {
  Users,
  Mail,
  Plus,
  MoreHorizontal,
  UserPlus,
  Trash2,
  RefreshCw,
  X,
  Crown,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { makeAuthenticatedRequest } from '@/hooks/useAuth';
import { getRoleDisplayName } from '@/lib/constants/roles';
import { usePermissions, useOrganizationPermissions } from '@/hooks/usePermissions';
import { logger } from '@/lib/logger';
import React from 'react';

interface TeamMember {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: string;
  joinedAt: string;
  lastLoginAt: string | null;
}

interface PendingInvite {
  id: string;
  email: string;
  role: string;
  expiresAt: string;
  createdAt: string;
}

export default function TeamManagementPage() {
  const params = useParams();
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const orgPerms = useOrganizationPermissions();
  const organizationId = params.id as string;

  const [members, setMembers] = useState<TeamMember[]>([]);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [availableRoles, setAvailableRoles] = useState<Array<{id: string, name: string, slug: string, description: string}>>([]);
  const [loading, setLoading] = useState(true);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    email: '',
    role: 'member',
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTeamData();
  }, [organizationId]);

  const fetchTeamData = async () => {
    try {
      setLoading(true);
      const [membersResponse, invitesResponse, rolesResponse] = await Promise.all([
        makeAuthenticatedRequest(`/api/organizations/${organizationId}/team`),
        makeAuthenticatedRequest(
          `/api/organizations/${organizationId}/invites`
        ),
        makeAuthenticatedRequest(`/api/organizations/${organizationId}/invite-roles`),
      ]);

      if (membersResponse.ok) {
        const membersResult = await membersResponse.json();
        setMembers(membersResult.data);
      }

      if (invitesResponse.ok) {
        const invitesResult = await invitesResponse.json();
        setPendingInvites(invitesResult.data);
      }

      if (rolesResponse.ok) {
        const rolesResult = await rolesResponse.json();
        setAvailableRoles(rolesResult.roles || []);
        // Set default role to first available role
        if (rolesResult.roles && rolesResult.roles.length > 0) {
          setInviteForm(prev => ({ ...prev, role: rolesResult.roles[0].slug }));
        }
      } else {
        // If API fails, show error and don't set fallback roles
        logger.error('Failed to fetch roles from API');
        setAvailableRoles([]);
        setError('Failed to load available roles. Please try again.');
      }
    } catch (error: unknown) {
      logger.error('Error fetching team data:', error as Error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteForm.email.trim()) return;

    setInviteLoading(true);
    try {
      const response = await makeAuthenticatedRequest(
        `/api/organizations/${organizationId}/team`,
        {
          method: 'POST',
          body: JSON.stringify(inviteForm),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to send invitation');
      }

      // Reset form and refresh data
      setInviteForm({ email: '', role: 'member' });
      setShowInviteForm(false);
      await fetchTeamData();
    } catch (error: unknown) {
      logger.error('Error inviting member:', error as Error);
      setError(error.message);
    } finally {
      setInviteLoading(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    const confirmed = window.confirm('Are you sure you want to remove this member?');
    
    if (!confirmed) return;

    try {
      const response = await makeAuthenticatedRequest(
        `/api/organizations/${organizationId}/team?memberId=${memberId}`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to remove member');
      }

      await fetchTeamData();
    } catch (error: unknown) {
      logger.error('Error removing member:', error as Error);
      setError(error.message);
    }
  };

  const handleCancelInvite = async (inviteId: string) => {
    const confirmed = window.confirm('Are you sure you want to cancel this invitation?');
    
    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/organizations/${organizationId}/invites?inviteId=${inviteId}`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to cancel invitation');
      }

      await fetchTeamData();
    } catch (error: unknown) {
      logger.error('Error cancelling invitation:', error as Error);
      setError(error.message);
    }
  };

  const handleResendInvite = async (inviteId: string) => {
    try {
      const response = await makeAuthenticatedRequest(
        `/api/organizations/${organizationId}/invites`,
        {
          method: 'POST',
          body: JSON.stringify({ inviteId }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to resend invitation');
      }

      // Show success message or refresh data
      await fetchTeamData();
    } catch (error: unknown) {
      logger.error('Error resending invitation:', error as Error);
      setError(error.message);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never';

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Never';

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin':
        return <Crown className="h-4 w-4" />;
      case 'tenant_admin':
        return <Crown className="h-4 w-4" />;
      case 'organization_manager':
        return <User className="h-4 w-4" />;
      case 'member':
        return <User className="h-4 w-4" />;
      case 'viewer':
        return <User className="h-4 w-4" />;
      case 'guest':
        return <User className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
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

  const memberColumns = [
    {
      key: 'name',
      label: 'Member',
      render: (value: React.FormEvent, row: TeamMember) => (
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
            {row.image ? (
              <img
                src={row.image}
                alt={row.name || row.email}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <span className="text-xs font-medium">
                {(row.name || row.email).charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <p className="text-sm font-medium">{row.name || 'Unknown User'}</p>
            <p className="text-xs text-muted-foreground">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (value: string, row: TeamMember) => (
        <Badge
          variant={getRoleBadgeVariant(value)}
          className="flex items-center space-x-1"
        >
          {getRoleIcon(value)}
          <span>{getRoleDisplayName(value)}</span>
        </Badge>
      ),
    },
    {
      key: 'joinedAt',
      label: 'Joined',
      render: (value: string) => formatDate(value),
    },
    {
      key: 'lastLoginAt',
      label: 'Last Active',
      render: (value: string | null) => (value ? formatDate(value) : 'Never'),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (value: React.FormEvent, row: TeamMember) => (
        <div className="flex items-center space-x-2">
          {row.role !== 'tenant_admin' && orgPerms.canRemoveMembers && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleRemoveMember(row.id)}
              className="text-destructive hover:text-destructive hover:bg-destructive/10 p-1 h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const inviteColumns = [
    {
      key: 'email',
      label: 'Email',
      render: (value: string, row: PendingInvite) => (
        <div className="flex items-center space-x-2">
          <Mail className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">{value}</span>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (value: string) => (
        <Badge variant="outline" className="flex items-center space-x-1">
          {getRoleIcon(value)}
          <span>{getRoleDisplayName(value)}</span>
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      label: 'Invited',
      render: (value: string) => formatDate(value),
    },
    {
      key: 'expiresAt',
      label: 'Expires',
      render: (value: string) => {
        const isExpired = new Date(value) < new Date();
        return (
          <span className={cn('text-sm', isExpired && 'text-destructive')}>
            {formatDate(value)}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (value: React.FormEvent, row: PendingInvite) => (
        <div className="flex items-center space-x-2">
          {orgPerms.canInviteMembers && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleResendInvite(row.id)}
              title="Resend invitation"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          )}
          {orgPerms.canInviteMembers && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleCancelInvite(row.id)}
              className="text-destructive hover:text-destructive"
              title="Cancel invitation"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  // Check if user has permission to view team page
  if (!orgPerms.canViewMembers) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <H1 className="mb-2">Access Denied</H1>
            <P className="text-muted-foreground">
              You don't have permission to view team members.
            </P>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="h-64 bg-muted rounded" />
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
          <div>
            <H1 className="mb-2">Team Management</H1>
            <P className="text-muted-foreground">
              Manage your team members and invitations
            </P>
          </div>
          {orgPerms.canInviteMembers && (
            <Button onClick={() => setShowInviteForm(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Invite Member
            </Button>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-md">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {/* Invite Form Modal */}
        {showInviteForm && orgPerms.canInviteMembers && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Invite Team Member</CardTitle>
              <CardDescription>
                Send an invitation to join your organization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleInviteMember} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={inviteForm.email}
                    onChange={(e) =>
                      setInviteForm((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    placeholder="colleague@company.com"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="role">Role</Label>
                  <select
                    id="role"
                    value={inviteForm.role}
                    onChange={(e) =>
                      setInviteForm((prev) => ({
                        ...prev,
                        role: e.target.value,
                      }))
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {availableRoles.map((role) => (
                      <option key={role.id} value={role.slug}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={inviteLoading}>
                    {inviteLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4 mr-2" />
                        Send Invitation
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Team Members */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Team Members ({members.length})
            </CardTitle>
            <CardDescription>
              Current members of your organization
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={members}
              columns={memberColumns}
              searchable={true}
              sortable={true}
              pagination={true}
              pageSize={10}
            />
          </CardContent>
        </Card>

        {/* Pending Invitations */}
        {pendingInvites.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Mail className="h-5 w-5 mr-2" />
                Pending Invitations ({pendingInvites.length})
              </CardTitle>
              <CardDescription>
                Invitations that haven't been accepted yet
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={pendingInvites}
                columns={inviteColumns}
                searchable={true}
                sortable={true}
                pagination={true}
                pageSize={10}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
