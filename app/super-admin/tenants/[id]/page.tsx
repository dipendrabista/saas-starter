/**
 * Super Admin - Tenant Details Page
 *
 * Displays detailed information about a specific tenant.
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import {
  Building2,
  Users,
  Calendar,
  Globe,
  CreditCard,
  ArrowLeft,
  Settings,
  Activity,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';

interface Tenant {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  subdomain: string | null;
  isActive: boolean;
  subscription: string;
  trialEndsAt: string | null;
  createdAt: string;
  updatedAt: string;
  userCount: number;
}

export default function TenantDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const tenantId = params.id as string;
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check authentication
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !user) {
      router.push('/auth/login');
      return;
    }

    if (user.role !== 'super_admin') {
      router.push('/dashboard');
      return;
    }
  }, [isAuthenticated, user, authLoading, router]);

  // Fetch tenant details
  useEffect(() => {
    if (user?.role === 'super_admin' && tenantId) {
      fetchTenant();
    }
  }, [user, tenantId]);

  const fetchTenant = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`/api/super-admin/tenants/${tenantId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch tenant');
      }

      const data = await response.json();
      setTenant(data.tenant);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      logger.error('Error fetching tenant:', err);
      toast.error('Failed to load tenant details');
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <P>Loading tenant details...</P>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user || user.role !== 'super_admin') {
    return null;
  }

  if (error || !tenant) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Button variant="outline" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Card>
          <CardContent className="pt-6 text-center">
            <P className="text-destructive mb-4">{error || 'Tenant not found'}</P>
            <Button onClick={fetchTenant}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Button variant="outline" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="flex items-center justify-between">
          <div>
            <H1 className="text-3xl font-bold flex items-center gap-4">
              <Building2 className="h-8 w-8 text-primary" />
              {tenant.name}
            </H1>
            <P className="text-muted-foreground mt-2">Tenant Details</P>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => router.push(`/super-admin/tenants/${tenant.id}/settings`)}
            >
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button onClick={() => router.push(`/super-admin/tenants/${tenant.id}/users`)}>
              <Users className="h-4 w-4 mr-2" />
              View Users
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* General Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              General Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <P className="text-sm text-muted-foreground">Tenant Name</P>
              <P className="font-semibold">{tenant.name}</P>
            </div>
            <div>
              <P className="text-sm text-muted-foreground">Slug</P>
              <P className="font-mono text-sm">{tenant.slug}</P>
            </div>
            <div>
              <P className="text-sm text-muted-foreground">Status</P>
              <Badge variant={tenant.isActive ? 'default' : 'destructive'}>
                {tenant.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <div>
              <P className="text-sm text-muted-foreground">User Count</P>
              <P className="font-semibold">{tenant.userCount} users</P>
            </div>
          </CardContent>
        </Card>

        {/* Domain Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Domain Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <P className="text-sm text-muted-foreground">Subdomain</P>
              <P className="font-mono text-sm">{tenant.subdomain || 'Not set'}</P>
            </div>
            <div>
              <P className="text-sm text-muted-foreground">Custom Domain</P>
              <P className="font-mono text-sm">{tenant.domain || 'Not set'}</P>
            </div>
            {tenant.subdomain && (
              <div>
                <P className="text-sm text-muted-foreground">Access URL</P>
                <a
                  href={`http://${tenant.subdomain}.localhost:3000`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline font-mono text-sm"
                >
                  {tenant.subdomain}.localhost:3000
                </a>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subscription Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Subscription
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <P className="text-sm text-muted-foreground">Plan</P>
              <Badge className="font-semibold">{tenant.subscription}</Badge>
            </div>
            {tenant.trialEndsAt && new Date(tenant.trialEndsAt) > new Date() && (
              <div>
                <P className="text-sm text-muted-foreground">Trial Ends</P>
                <P className="font-semibold">
                  {new Date(tenant.trialEndsAt).toLocaleDateString()}
                </P>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Activity Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <P className="text-sm text-muted-foreground">Created</P>
              <P className="font-semibold">
                {new Date(tenant.createdAt).toLocaleDateString()} at{' '}
                {new Date(tenant.createdAt).toLocaleTimeString()}
              </P>
            </div>
            <div>
              <P className="text-sm text-muted-foreground">Last Updated</P>
              <P className="font-semibold">
                {new Date(tenant.updatedAt).toLocaleDateString()} at{' '}
                {new Date(tenant.updatedAt).toLocaleTimeString()}
              </P>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

