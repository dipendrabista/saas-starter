/**
 * Super Admin - Tenant Management Page
 *
 * Page for super admins to manage all tenants in the system.
 * Provides tenant listing, creation, editing, and management capabilities.
 */

'use client';

import React, { useState, useEffect } from 'react';
import { H1 } from '@/components/common/Typography';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Badge } from '@/components/common/Badge';
import { Card } from '@/components/common/Card';
import {
  Building2,
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Users,
  Calendar,
  Globe,
  Settings,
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

interface TenantStats {
  totalTenants: number;
  activeTenants: number;
  inactiveTenants: number;
  trialTenants: number;
  totalUsers: number;
}

export default function TenantManagementPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [stats, setStats] = useState<TenantStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<
    'all' | 'active' | 'inactive' | 'trial'
  >('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [newTenant, setNewTenant] = useState({
    name: '',
    slug: '',
    domain: '',
    subdomain: '',
  });

  // Delete confirmation modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [tenantToDelete, setTenantToDelete] = useState<Tenant | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Check authentication and authorization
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

  // Fetch tenants and stats
  useEffect(() => {
    if (user?.role === 'super_admin') {
      fetchTenants();
      fetchStats();
    }
  }, [user]);

  const fetchTenants = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch('/api/super-admin/tenants', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch tenants');
      }

      const data = await response.json();
      setTenants(data.tenants);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      logger.error('Error fetching tenants:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        logger.error('Authentication token not found');
        return;
      }

      const response = await fetch('/api/super-admin/stats', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch stats');
      }

      const data = await response.json();
      setStats(data);
    } catch (err) {
      logger.error('Error fetching stats:', err);
    }
  };

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      const response = await fetch('/api/super-admin/tenants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newTenant),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create tenant');
      }

      toast.success('Tenant created successfully');
      setShowCreateModal(false);
      setNewTenant({ name: '', slug: '', domain: '', subdomain: '' });
      fetchTenants();
      fetchStats();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to create tenant'
      );
    }
  };

  const handleToggleTenantStatus = async (
    tenantId: string,
    currentStatus: boolean
  ) => {
    try {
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
        body: JSON.stringify({ isActive: !currentStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update tenant status');
      }

      toast.success(
        `Tenant ${!currentStatus ? 'activated' : 'deactivated'} successfully`
      );
      fetchTenants();
      fetchStats();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update tenant status'
      );
    }
  };

  const handleEditTenant = (tenant: Tenant) => {
    setEditingTenant(tenant);
    setShowEditModal(true);
  };

  const handleUpdateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTenant) return;

    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      const response = await fetch(
        `/api/super-admin/tenants/${editingTenant.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editingTenant.name,
            slug: editingTenant.slug,
            domain: editingTenant.domain,
            subdomain: editingTenant.subdomain,
            subscription: editingTenant.subscription,
            isActive: editingTenant.isActive,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update tenant');
      }

      toast.success('Tenant updated successfully');
      setShowEditModal(false);
      setEditingTenant(null);
      fetchTenants();
      fetchStats();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update tenant'
      );
    }
  };

  const handleDeleteTenant = (tenant: Tenant) => {
    setTenantToDelete(tenant);
    setShowDeleteModal(true);
    setDeleteConfirmText('');
  };

  const confirmDeleteTenant = async () => {
    if (!tenantToDelete) return;

    if (deleteConfirmText !== tenantToDelete.name) {
      toast.error('Deletion cancelled - name did not match');
      return;
    }

    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      const response = await fetch(
        `/api/super-admin/tenants/${tenantToDelete.id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete tenant');
      }

      toast.success('Tenant deleted successfully');
      setShowDeleteModal(false);
      setTenantToDelete(null);
      setDeleteConfirmText('');
      fetchTenants();
      fetchStats();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to delete tenant'
      );
    }
  };

  const cancelDeleteTenant = () => {
    setShowDeleteModal(false);
    setTenantToDelete(null);
    setDeleteConfirmText('');
  };

  // Filter tenants based on search and status
  const filteredTenants = tenants.filter((tenant) => {
    const matchesSearch =
      tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tenant.domain &&
        tenant.domain.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'active' && tenant.isActive) ||
      (filterStatus === 'inactive' && !tenant.isActive) ||
      (filterStatus === 'trial' &&
        tenant.trialEndsAt &&
        new Date(tenant.trialEndsAt) > new Date());

    return matchesSearch && matchesStatus;
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user || user.role !== 'super_admin') {
    return null;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <H1 className="flex items-center gap-2">
              <Building2 className="h-8 w-8 text-primary" />
              Tenant Management
            </H1>
            <p className="text-muted-foreground mt-2">
              Manage all tenants in the system
            </p>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Tenant
          </Button>
        </div>
      </div>

      {/* Quick Summary Bar */}
      {stats && (
        <div className="bg-muted/50 rounded-lg p-4 mb-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {stats.totalTenants}
                </span>{' '}
                Total
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500"></div>
              <span className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {stats.activeTenants}
                </span>{' '}
                Active
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-red-500"></div>
              <span className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {stats.inactiveTenants}
                </span>{' '}
                Inactive
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {stats.totalUsers}
                </span>{' '}
                Users
              </span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => (window.location.href = '/super-admin')}
            className="text-xs"
          >
            View Dashboard
          </Button>
        </div>
      )}

      {/* Search and Filter */}
      <Card className="p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tenants..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="trial">Trial</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Tenants List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : error ? (
        <Card className="p-6">
          <div className="text-center">
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={fetchTenants}>Try Again</Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredTenants.map((tenant) => (
            <Card key={tenant.id} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-2 flex-wrap">
                    <h3 className="text-lg font-semibold text-foreground">
                      {tenant.name}
                    </h3>
                    <Badge
                      variant={tenant.isActive ? 'default' : 'destructive'}
                    >
                      {tenant.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <Badge
                      className={
                        tenant.subscription === 'FREE'
                          ? 'bg-muted text-muted-foreground'
                          : tenant.subscription === 'PRO'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100'
                            : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100'
                      }
                    >
                      {tenant.subscription}
                    </Badge>
                    {tenant.trialEndsAt &&
                      new Date(tenant.trialEndsAt) > new Date() && (
                        <Badge variant="secondary">Trial</Badge>
                      )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      <span>{tenant.slug}</span>
                    </div>
                    {tenant.domain && (
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        <span>{tenant.domain}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>{tenant.userCount} users</span>
                    </div>
                  </div>

                  <div className="mt-2 text-xs text-muted-foreground">
                    Created: {new Date(tenant.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      router.push(`/super-admin/tenants/${tenant.id}/users`)
                    }
                  >
                    <Users className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditTenant(tenant)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handleToggleTenantStatus(tenant.id, tenant.isActive)
                    }
                  >
                    {tenant.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteTenant(tenant)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          {filteredTenants.length === 0 && (
            <Card className="p-12">
              <div className="text-center">
                <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No tenants found
                </h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm || filterStatus !== 'all'
                    ? 'Try adjusting your search or filter criteria.'
                    : 'Get started by creating your first tenant.'}
                </p>
                {!searchTerm && filterStatus === 'all' && (
                  <Button onClick={() => setShowCreateModal(true)}>
                    Create Tenant
                  </Button>
                )}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Create Tenant Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Create New Tenant
            </h2>

            <form onSubmit={handleCreateTenant} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Tenant Name
                </label>
                <Input
                  value={newTenant.name}
                  onChange={(e) =>
                    setNewTenant({ ...newTenant, name: e.target.value })
                  }
                  placeholder="Enter tenant name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Slug
                </label>
                <Input
                  value={newTenant.slug}
                  onChange={(e) =>
                    setNewTenant({ ...newTenant, slug: e.target.value })
                  }
                  placeholder="Enter tenant slug"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Domain (Optional)
                </label>
                <Input
                  value={newTenant.domain}
                  onChange={(e) =>
                    setNewTenant({ ...newTenant, domain: e.target.value })
                  }
                  placeholder="Enter custom domain"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Subdomain (Optional)
                </label>
                <Input
                  value={newTenant.subdomain}
                  onChange={(e) =>
                    setNewTenant({ ...newTenant, subdomain: e.target.value })
                  }
                  placeholder="Enter subdomain"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="submit" className="flex-1">
                  Create Tenant
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Edit Tenant Modal */}
      {showEditModal && editingTenant && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Edit Tenant
            </h2>

            <form onSubmit={handleUpdateTenant} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Tenant Name
                </label>
                <Input
                  value={editingTenant.name}
                  onChange={(e) =>
                    setEditingTenant({ ...editingTenant, name: e.target.value })
                  }
                  placeholder="Enter tenant name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Slug
                </label>
                <Input
                  value={editingTenant.slug}
                  onChange={(e) =>
                    setEditingTenant({ ...editingTenant, slug: e.target.value })
                  }
                  placeholder="Enter tenant slug"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Domain (Optional)
                </label>
                <Input
                  value={editingTenant.domain || ''}
                  onChange={(e) =>
                    setEditingTenant({
                      ...editingTenant,
                      domain: e.target.value,
                    })
                  }
                  placeholder="Enter custom domain"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Subdomain (Optional)
                </label>
                <Input
                  value={editingTenant.subdomain || ''}
                  onChange={(e) =>
                    setEditingTenant({
                      ...editingTenant,
                      subdomain: e.target.value,
                    })
                  }
                  placeholder="Enter subdomain"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Subscription
                </label>
                <select
                  value={editingTenant.subscription}
                  onChange={(e) =>
                    setEditingTenant({
                      ...editingTenant,
                      subscription: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                >
                  <option value="FREE">Free</option>
                  <option value="PRO">Pro</option>
                  <option value="ENTERPRISE">Enterprise</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={editingTenant.isActive}
                  onChange={(e) =>
                    setEditingTenant({
                      ...editingTenant,
                      isActive: e.target.checked,
                    })
                  }
                  className="rounded border-border"
                />
                <label
                  htmlFor="isActive"
                  className="text-sm font-medium text-foreground"
                >
                  Active
                </label>
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="submit" className="flex-1">
                  Update Tenant
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingTenant(null);
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && tenantToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-xl font-semibold text-destructive flex items-center gap-2 mb-4">
              <Trash2 className="h-5 w-5" />
              Delete Tenant
            </h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-muted-foreground">
                  ⚠️ <strong>WARNING:</strong> This action cannot be undone.
                </p>
                <p className="text-muted-foreground">
                  This will permanently delete{' '}
                  <strong className="text-foreground">
                    {tenantToDelete.name}
                  </strong>{' '}
                  and all associated data including:
                </p>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 ml-4">
                  <li>All users ({tenantToDelete.userCount})</li>
                  <li>All projects and organizations</li>
                  <li>All files and data</li>
                  <li>All settings and configurations</li>
                </ul>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Type{' '}
                  <span className="font-bold text-destructive">
                    {tenantToDelete.name}
                  </span>{' '}
                  to confirm:
                </label>
                <Input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="Enter tenant name"
                  className="w-full"
                  autoFocus
                />
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  variant="outline"
                  onClick={cancelDeleteTenant}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={confirmDeleteTenant}
                  disabled={deleteConfirmText !== tenantToDelete.name}
                  className="flex-1"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Permanently
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
