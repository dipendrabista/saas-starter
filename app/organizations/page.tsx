'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
import {
  Building2,
  Plus,
  Users,
  Calendar,
  ArrowRight,
  Crown,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth, makeAuthenticatedRequest } from '@/hooks/useAuth';
import { getRoleDisplayName } from '@/lib/constants/roles';
import { usePermissions, useOrganizationPermissions } from '@/hooks/usePermissions';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';

interface Organization {
  id: string;
  name: string;
  description: string | null;
  logo: string | null;
  website: string | null;
  slug: string;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  role: string;
  joinedAt: string;
}

export default function OrganizationsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { hasPermission, isLoading: permissionsLoading } = usePermissions();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settingDefault, setSettingDefault] = useState<string | null>(null);
  
  // Get organization permissions
  const orgPerms = useOrganizationPermissions();

  // ✅ Database-driven: Check authentication and permissions
  useEffect(() => {
    // Wait for both auth and permissions to load
    if (authLoading || permissionsLoading) return;

    if (!isAuthenticated || !user) {
      router.push('/auth/login');
      return;
    }

    // ✅ Database-driven: Check if user has permission to view organizations
    if (!hasPermission('organization:view_page')) {
      router.push('/dashboard');
      toast.error('You do not have permission to view organizations');
      return;
    }

    // Fetch organizations if permission granted
    fetchOrganizations();
  }, [
    isAuthenticated,
    user,
    authLoading,
    permissionsLoading,
    router,
    hasPermission,
  ]);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const response = await makeAuthenticatedRequest('/api/organizations');

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication required. Please log in.');
        }
        throw new Error('Failed to fetch organizations');
      }

      const result = await response.json();
      setOrganizations(result.data || []);
    } catch (error: unknown) {
      logger.error('Error fetching organizations:', error as Error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Unknown';

    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }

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

  const handleSetDefault = async (orgId: string) => {
    try {
      setSettingDefault(orgId);
      const response = await makeAuthenticatedRequest(
        `/api/organizations/${orgId}/set-default`,
        {
          method: 'PUT',
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || 'Failed to set default organization'
        );
      }

      // Refresh organizations list
      await fetchOrganizations();
    } catch (error: unknown) {
      logger.error('Error setting default organization:', error as Error);
      setError(error.message);
    } finally {
      setSettingDefault(null);
    }
  };

  if (authLoading || permissionsLoading || loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-muted rounded w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-muted rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="text-center">
        <H1 className="text-2xl font-bold text-destructive mb-4">
          Authentication Required
        </H1>
        <P className="text-muted-foreground mb-4">
          Please log in to view your organizations.
        </P>
        <Button onClick={() => router.push('/auth/login')}>Go to Login</Button>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center">
        <H1 className="text-destructive mb-4">Error</H1>
        <P className="text-muted-foreground mb-4">{error}</P>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <H1 className="mb-2">My Organizations</H1>
          <Lead className="text-muted-foreground">
            Manage your organizations and teams
          </Lead>
        </div>
        {orgPerms.canCreateOrganization && (
          <Button onClick={() => router.push('/organizations/create')}>
            <Plus className="h-4 w-4 mr-2" />
            Create Organization
          </Button>
        )}
      </div>

      {organizations.length === 0 ? (
        /* Empty State */
        <Card className="text-center py-12">
          <CardContent>
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                <Building2 className="h-8 w-8 text-primary-foreground" />
              </div>
            </div>
            <H2 className="mb-2">No Organizations Yet</H2>
            <P className="text-muted-foreground mb-6 max-w-md mx-auto">
              Create your first organization to start collaborating with your
              team. Organizations help you manage projects, invite team members,
              and control access.
            </P>
            {orgPerms.canCreateOrganization && (
              <Button onClick={() => router.push('/organizations/create')}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Organization
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        /* Organizations Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {organizations.map((org) => (
            <Card
              key={org.id}
              className="hover:shadow-lg transition-shadow cursor-pointer group"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                      {org.logo ? (
                        <img
                          src={org.logo}
                          alt={org.name}
                          className="h-6 w-6 rounded object-cover"
                        />
                      ) : (
                        <Building2 className="h-5 w-5 text-primary-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">
                        {org.name}
                      </CardTitle>
                      <CardDescription className="text-xs">
                        {org.slug}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    <Badge
                      variant={getRoleBadgeVariant(org.role)}
                      className="flex items-center space-x-1"
                    >
                      {getRoleIcon(org.role)}
                      <span>{getRoleDisplayName(org.role)}</span>
                    </Badge>
                    {org.isDefault && (
                      <Badge variant="outline" className="text-xs">
                        Default
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                {org.description && (
                  <P className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {org.description}
                  </P>
                )}

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3 mr-1" />
                    Joined {formatDate(org.joinedAt)}
                  </div>
                  {org.website && (
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Building2 className="h-3 w-3 mr-1" />
                      <a
                        href={org.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-primary truncate"
                      >
                        {org.website}
                      </a>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/organization/${org.id}`)}
                      className="flex-1"
                    >
                      <ArrowRight className="h-3 w-3 mr-1" />
                      View
                    </Button>
                    {org.role === 'tenant_admin' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          router.push(`/organization/${org.id}/team`)
                        }
                        className="px-2"
                      >
                        <Users className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>

                {/* Set as Default Button */}
                {!org.isDefault && org.role === 'tenant_admin' && (
                  <div className="mt-4 pt-3 border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSetDefault(org.id)}
                      disabled={settingDefault === org.id}
                      className="w-full text-xs"
                    >
                      {settingDefault === org.id ? (
                        <>
                          <div className="h-3 w-3 animate-spin rounded-full border border-primary border-t-transparent mr-2" />
                          Setting...
                        </>
                      ) : (
                        'Set as Default Organization'
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
