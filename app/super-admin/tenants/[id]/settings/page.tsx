/**
 * Super Admin - Tenant Settings Page
 *
 * Allows super admin to manage tenant settings and configurations.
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
import { Input } from '@/components/common/Input';
import { H1, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import {
  Settings as SettingsIcon,
  ArrowLeft,
  Save,
  Building2,
  Globe,
  CreditCard,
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
}

export default function TenantSettingsPage() {
  const router = useRouter();
  const params = useParams();
  const tenantId = params.id as string;
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    domain: '',
    subdomain: '',
    subscription: 'FREE',
    isActive: true,
  });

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

      // Update form data
      setFormData({
        name: data.tenant.name,
        slug: data.tenant.slug,
        domain: data.tenant.domain || '',
        subdomain: data.tenant.subdomain || '',
        subscription: data.tenant.subscription,
        isActive: data.tenant.isActive,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      logger.error('Error fetching tenant:', err);
      toast.error('Failed to load tenant settings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const token = localStorage.getItem('access_token');
      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      const response = await fetch(`/api/super-admin/tenants/${tenantId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update tenant');
      }

      toast.success('Tenant settings updated successfully');
      fetchTenant(); // Refresh data
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update tenant');
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <P>Loading tenant settings...</P>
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
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <Button variant="outline" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="flex items-center justify-between">
          <div>
            <H1 className="text-3xl font-bold flex items-center gap-4">
              <SettingsIcon className="h-8 w-8 text-primary" />
              Tenant Settings
            </H1>
            <P className="text-muted-foreground mt-2">{tenant.name}</P>
          </div>
          <Badge variant={tenant.isActive ? 'default' : 'destructive'}>
            {tenant.isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      </div>

      <div className="space-y-6">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              General Settings
            </CardTitle>
            <CardDescription>Basic tenant information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Tenant Name
              </label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter tenant name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Slug
              </label>
              <Input
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="Enter tenant slug"
                className="font-mono"
              />
              <P className="text-xs text-muted-foreground mt-2">
                Used for identification and routing
              </P>
            </div>
          </CardContent>
        </Card>

        {/* Domain Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Domain Settings
            </CardTitle>
            <CardDescription>Configure tenant domains</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Subdomain
              </label>
              <Input
                value={formData.subdomain}
                onChange={(e) => setFormData({ ...formData, subdomain: e.target.value })}
                placeholder="subdomain"
                className="font-mono"
              />
              <P className="text-xs text-muted-foreground mt-2">
                Tenant will be accessible at: {formData.subdomain || 'subdomain'}.localhost:3000
              </P>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Custom Domain (Optional)
              </label>
              <Input
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                placeholder="example.com"
                className="font-mono"
              />
              <P className="text-xs text-muted-foreground mt-2">
                Configure a custom domain for this tenant
              </P>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Subscription
            </CardTitle>
            <CardDescription>Manage subscription plan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Subscription Plan
              </label>
              <select
                value={formData.subscription}
                onChange={(e) =>
                  setFormData({ ...formData, subscription: e.target.value })
                }
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="FREE">Free ($0/month)</option>
                <option value="PRO">Pro ($29/month)</option>
                <option value="ENTERPRISE">Enterprise ($99/month)</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className="rounded border-border"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-foreground">
                Active (Users can log in)
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end gap-4">
          <Button variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-background mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

