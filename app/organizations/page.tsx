'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { H1, H2, P, Lead } from '@/components/common/Typography';
import { 
  Building2, 
  Plus, 
  Users, 
  Mail, 
  Calendar,
  ArrowRight,
  Settings,
  Crown,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';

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
  role: string;
  joinedAt: string;
}

export default function OrganizationsPage() {
  const router = useRouter();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/organizations');
      
      if (!response.ok) {
        throw new Error('Failed to fetch organizations');
      }

      const result = await response.json();
      setOrganizations(result.data || []);
    } catch (error: any) {
      console.error('Error fetching organizations:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getRoleIcon = (role: string) => {
    return role === 'OWNER' ? <Crown className="h-4 w-4" /> : <User className="h-4 w-4" />;
  };

  const getRoleBadgeVariant = (role: string) => {
    return role === 'OWNER' ? 'default' : 'secondary';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 bg-muted rounded" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <H1 className="text-destructive mb-4">Error</H1>
            <P className="text-muted-foreground mb-4">
              {error}
            </P>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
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
            <H1 className="mb-2">My Organizations</H1>
            <Lead className="text-muted-foreground">
              Manage your organizations and teams
            </Lead>
          </div>
          <Button onClick={() => router.push('/organization/setup')}>
            <Plus className="h-4 w-4 mr-2" />
            Create Organization
          </Button>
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
                Create your first organization to start collaborating with your team. 
                Organizations help you manage projects, invite team members, and control access.
              </P>
              <Button onClick={() => router.push('/organization/setup')}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Organization
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* Organizations Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {organizations.map((org) => (
              <Card key={org.id} className="hover:shadow-lg transition-shadow cursor-pointer group">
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
                        <CardTitle className="text-lg truncate">{org.name}</CardTitle>
                        <CardDescription className="text-xs">
                          {org.slug}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge 
                      variant={getRoleBadgeVariant(org.role)} 
                      className="flex items-center space-x-1"
                    >
                      {getRoleIcon(org.role)}
                      <span>{org.role}</span>
                    </Badge>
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
                      {org.role === 'OWNER' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => router.push(`/organization/${org.id}/team`)}
                          className="px-2"
                        >
                          <Users className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        {organizations.length > 0 && (
          <div className="mt-12">
            <H2 className="mb-6">Quick Actions</H2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                      <Plus className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Create Organization</h3>
                      <p className="text-sm text-muted-foreground">Start a new organization</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center">
                      <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Manage Teams</h3>
                      <p className="text-sm text-muted-foreground">Invite and manage members</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                      <Settings className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Settings</h3>
                      <p className="text-sm text-muted-foreground">Configure your preferences</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
