'use client';

import { useOrganizationContext } from '@/hooks/useOrganizationContext';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { H1, P } from '@/components/common/Typography';
import {
  Loader2,
  Building2,
  Globe,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

interface OrganizationContextProps {
  children?: React.ReactNode;
}

export function OrganizationContext({ children }: OrganizationContextProps) {
  const { organization, loading, error, refetch } = useOrganizationContext();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <P className="text-muted-foreground">
            Loading organization context...
          </P>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-[500px]">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-destructive flex items-center">
              <AlertCircle className="h-6 w-6 mr-2" />
              Organization Not Found
            </CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <P className="text-sm text-muted-foreground">
                The subdomain you're trying to access doesn't have an associated
                organization. Please check the URL or contact support if you
                believe this is an error.
              </P>
              <div className="flex gap-2">
                <Button onClick={refetch} variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retry
                </Button>
                <Button onClick={() => (window.location.href = '/')}>
                  Go to Main Site
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-[500px]">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-foreground">
              No Organization
            </CardTitle>
            <CardDescription>No organization context available</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => (window.location.href = '/')}>
              Go to Main Site
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Organization Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {organization.logo ? (
                <img
                  src={organization.logo}
                  alt={organization.name}
                  className="h-8 w-8 rounded"
                />
              ) : (
                <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-4 w-4 text-primary" />
                </div>
              )}
              <div>
                <H1 className="text-xl font-bold text-foreground">{organization.name}</H1>
                <div className="flex items-center space-x-2">
                  <Badge
                    variant={organization.isActive ? 'default' : 'secondary'}
                  >
                    {organization.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  {organization.subdomain && (
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Globe className="h-3 w-3 mr-1" />
                      {organization.subdomain}.yourapp.com
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="text-right text-sm text-muted-foreground">
              <P>Tenant: {organization.tenant?.name || 'N/A'}</P>
              {organization.domain && <P>Domain: {organization.domain}</P>}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {children || (
          <div className="text-center">
            <H1 className="text-2xl font-bold mb-4">
              Welcome to {organization.name}
            </H1>
            <P className="text-muted-foreground mb-6">
              You're accessing this organization via subdomain:{' '}
              <strong>{organization.subdomain}</strong>
            </P>
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle>Organization Details</CardTitle>
                <CardDescription>
                  Current organization information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <P className="font-medium">Name:</P>
                    <P className="text-muted-foreground">{organization.name}</P>
                  </div>
                  <div>
                    <P className="font-medium">Slug:</P>
                    <P className="text-muted-foreground">{organization.slug}</P>
                  </div>
                  <div>
                    <P className="font-medium">Subdomain:</P>
                    <P className="text-muted-foreground">
                      {organization.subdomain || 'Not set'}
                    </P>
                  </div>
                  <div>
                    <P className="font-medium">Domain:</P>
                    <P className="text-muted-foreground">
                      {organization.domain || 'Not set'}
                    </P>
                  </div>
                  <div>
                    <P className="font-medium">Status:</P>
                    <Badge
                      variant={organization.isActive ? 'default' : 'secondary'}
                    >
                      {organization.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div>
                    <P className="font-medium">Created:</P>
                    <P className="text-muted-foreground">
                      {new Date(organization.createdAt).toLocaleDateString()}
                    </P>
                  </div>
                </div>
                {organization.description && (
                  <div>
                    <P className="font-medium">Description:</P>
                    <P className="text-muted-foreground">
                      {organization.description}
                    </P>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
