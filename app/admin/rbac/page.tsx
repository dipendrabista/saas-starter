/**
 * RBAC Management Dashboard - DATABASE DRIVEN
 *
 * Fully functional dashboard with real database integration
 */

'use client';

import { useState, useEffect } from 'react';
import { H1, H2 } from '@/components/common/Typography';
import { useConfirmation, ConfirmationModal as ConfirmationModalComponent } from '@/components/common/ConfirmationModal';
import { logger } from '@/lib/logger';
import {
  Shield,
  Users,
  Key,
  TrendingUp,
  Plus,
  X,
  Check,
  Search,
  ChevronDown,
  ChevronUp,
  Info,
  Trash2,
} from 'lucide-react';
import { useRoles } from '@/hooks/rbac/useRoles';
import { usePermissions, useRBACPagePermissions } from '@/hooks/usePermissions';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { toast } from '@/lib/toast-enhanced';
import { clearRoleDisplayCache } from '@/hooks/useRoleDisplay';
import { getPermissionDependencyManager } from '@/lib/rbac';
import { TemplateFormModal } from './TemplateFormModal';
import { User } from '@prisma/client';
import React from 'react';

export default function RBACDashboard() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { hasPermission, isLoading: permissionsLoading } = usePermissions();
  const rbacPerms = useRBACPagePermissions();
  const { confirm, ConfirmationModal: ConfirmationModalComponent } = useConfirmation();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'roles' | 'permissions' | 'users' | 'templates'
  >('overview');
  const [refreshKey, setRefreshKey] = useState(0);

  // ✅ Database-driven: Check authentication and permissions
  useEffect(() => {
    if (authLoading || permissionsLoading) return;

    if (!isAuthenticated || !user) {
      router.push('/auth/login');
      return;
    }

    if (!hasPermission('rbac:view_page')) {
      router.push('/dashboard');
      toast.error('You do not have permission to access RBAC management');
      return;
    }
  }, [
    isAuthenticated,
    user,
    authLoading,
    permissionsLoading,
    router,
    hasPermission,
  ]);

  const handleDataChange = () => {
    // Clear role display cache so badges upd`  1q234ate everywhere
    clearRoleDisplayCache();
    // Increment refresh key to trigger re-render of all tabs
    setRefreshKey((prev) => prev + 1);
  };

  // Loading state
  if (authLoading || permissionsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading RBAC...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <H1 className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            RBAC Management
          </H1>
          <p className="text-muted-foreground mt-2">
            Manage roles, permissions, and access control for your organization
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-border">
          {[
            { key: 'overview', label: 'Overview', canView: rbacPerms.canViewOverview },
            {
              key: 'roles',
              label: 'Roles',
              canView: rbacPerms.canViewRolesTab,
            },
            {
              key: 'permissions',
              label: 'Permissions',
              canView: rbacPerms.canViewPermissionsTab,
            },
            {
              key: 'users',
              label: 'Users',
              canView: rbacPerms.canViewUsersTab,
            },
            {
              key: 'templates',
              label: 'Templates',
              canView: rbacPerms.canViewTemplatesTab,
            },
          ]
            .filter((tab) => tab.canView)
            .map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-4 py-2 font-medium transition-colors capitalize ${
                  activeTab === tab.key
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <OverviewTab
              key={`overview-${refreshKey}`}
              permissions={rbacPerms}
            />
          )}
          {activeTab === 'roles' && (
            <RolesTab
              key={`roles-${refreshKey}`}
              onDataChange={handleDataChange}
              permissions={rbacPerms}
            />
          )}
          {activeTab === 'permissions' && (
            <PermissionsTab
              key={`permissions-${refreshKey}`}
              permissions={rbacPerms}
            />
          )}
          {activeTab === 'users' && (
            <UsersTab
              key={`users-${refreshKey}`}
              onDataChange={handleDataChange}
              permissions={rbacPerms}
              confirm={confirm}
            />
          )}
          {activeTab === 'templates' && (
            <TemplatesTab
              key={`templates-${refreshKey}`}
              permissions={rbacPerms}
              confirm={confirm}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// ===== OVERVIEW TAB =====
function OverviewTab() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch('/api/rbac/stats', {
        credentials: 'include',
        headers,
      });

      if (!response.ok) throw new Error('Failed to fetch stats');

      const data = await response.json();
      setStats(data.data);
    } catch (error: unknown) {
      logger.error('Failed to fetch stats', error as Error);
      toast.error('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="bg-card rounded-lg border border-border p-6 animate-pulse"
          >
            <div className="h-12 w-12 bg-muted rounded-lg mb-4"></div>
            <div className="h-4 w-20 bg-muted rounded mb-2"></div>
            <div className="h-6 w-16 bg-muted rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Shield className="w-6 h-6" />}
          title="Total Roles"
          value={stats?.totalRoles || 0}
          change="System & Custom"
          color="blue"
        />
        <StatCard
          icon={<Key className="w-6 h-6" />}
          title="Permissions"
          value={stats?.totalPermissions || 0}
          change="Active permissions"
          color="green"
        />
        <StatCard
          icon={<Users className="w-6 h-6" />}
          title="Total Users"
          value={stats?.totalUsers || 0}
          change="With role assignments"
          color="purple"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6" />}
          title="Active Assignments"
          value={stats?.activeUserRoles || 0}
          change="User-Role mappings"
          color="orange"
        />
      </div>

      {/* Recent Activity */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
        {stats?.recentActivity && stats.recentActivity.length > 0 ? (
          <div className="space-y-3">
            {stats.recentActivity.map((item: unknown, i: number) => (
              <ActivityItem key={i} {...item} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">
            No recent activity
          </p>
        )}
      </div>
    </div>
  );
}

// ===== ROLES TAB =====
function RolesTab({
  onDataChange,
  permissions,
}: {
  onDataChange?: () => void;
  permissions: ReturnType<typeof useRBACPagePermissions>;
}) {
  const { hasPermission } = usePermissions();
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserRole, setCurrentUserRole] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRole, setEditingRole] = useState<any>(null);
  const [showManagePermissionsModal, setShowManagePermissionsModal] =
    useState(false);
  const [managingPermissionsRole, setManagingPermissionsRole] =
    useState<any>(null);
  const [newRole, setNewRole] = useState({
    name: '',
    slug: '',
    description: '',
  });

  // Pagination & Filters
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleTypeFilter, setRoleTypeFilter] = useState('all'); // 'all', 'system', 'custom'
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Fetch current user role on mount
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const accessToken = localStorage.getItem('access_token');
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };

        if (accessToken) {
          headers['Authorization'] = `Bearer ${accessToken}`;
        }

        const response = await fetch('/api/auth/me', {
          credentials: 'include',
          headers,
        });

        if (response.ok) {
          const data = await response.json();
          setCurrentUserRole(data.role || '');
        }
      } catch (error) {
        logger.error('Failed to fetch current user', error as Error);
      }
    };

    fetchCurrentUser();
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1); // Reset to first page on search
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch roles when filters change
  useEffect(() => {
    fetchRoles();
  }, [currentPage, debouncedSearch, roleTypeFilter]);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      // Build query params
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20',
      });

      if (debouncedSearch) {
        params.append('search', debouncedSearch);
      }

      if (roleTypeFilter !== 'all') {
        params.append('roleType', roleTypeFilter);
      }

      const response = await fetch(`/api/rbac/roles?${params.toString()}`, {
        credentials: 'include',
        headers,
      });

      // Handle authentication errors
      if (response.status === 401) {
        toast.error('Session expired. Please login again.');
        localStorage.clear();
        window.location.href = '/auth/login?redirect=/admin/rbac';
        return;
      }

      if (response.status === 403) {
        toast.error('Unauthorized - Admin access required');
        return;
      }

      if (!response.ok) throw new Error('Failed to fetch roles');

      const data = await response.json();
      setRoles(data.data || []);
      setTotalPages(data.pagination.totalPages);
      setTotalCount(data.pagination.total);
    } catch (error: unknown) {
      logger.error('Failed to fetch roles', error as Error);
      if (error.message !== 'Failed to fetch roles') {
        toast.error('Failed to load roles. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const createRole = async (roleData: any) => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch('/api/rbac/roles', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify(roleData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create role');
      }

      toast.success('Role created successfully');
      await fetchRoles(); // Refresh list
      onDataChange?.(); // Refresh other tabs
    } catch (err: unknown) {
      logger.error('Error creating role:', err);
      toast.error(err.message || 'Failed to create role');
      throw err;
    }
  };

  const updateRole = async (roleId: string, updates: any) => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/rbac/roles/${roleId}`, {
        method: 'PUT',
        credentials: 'include',
        headers,
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update role');
      }

      toast.success('Role updated successfully');
      await fetchRoles(); // Refresh list
      onDataChange?.(); // Refresh other tabs
    } catch (err: unknown) {
      logger.error('Error updating role:', err);
      toast.error(err.message || 'Failed to update role');
      throw err;
    }
  };

  const deleteRole = async (roleId: string) => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/rbac/roles/${roleId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete role');
      }

      toast.success('Role deleted successfully');
      await fetchRoles(); // Refresh list
      onDataChange?.(); // Refresh other tabs
    } catch (err: unknown) {
      logger.error('Error deleting role:', err);
      toast.error(err.message || 'Failed to delete role');
      throw err;
    }
  };

  const handleCreateRole = async () => {
    try {
      await createRole({
        ...newRole,
        slug: newRole.slug || newRole.name.toLowerCase().replace(/\s+/g, '_'),
      });
      setShowCreateModal(false);
      setNewRole({ name: '', slug: '', description: '' });
      toast.success('Role created successfully');
      onDataChange?.(); // Refresh other tabs
    } catch (error: unknown) {
      // Error already handled by hook
    }
  };

  const handleEditRole = (role: React.FormEvent) => {
    setEditingRole(role);
    setShowEditModal(true);
  };

  const handleUpdateRole = async () => {
    if (!editingRole) return;

    try {
      await updateRole(editingRole.id, {
        name: editingRole.name,
        description: editingRole.description,
      });
      setShowEditModal(false);
      setEditingRole(null);
      toast.success('Role updated successfully');
      onDataChange?.(); // Refresh other tabs
    } catch (error: unknown) {
      // Error already handled by hook
    }
  };

  const handleDeleteRole = async (
    roleId: string,
    roleName: string,
    userCount?: number
  ) => {
    // Enhanced confirmation with user count warning
    const title =
      userCount && userCount > 0 ? 'Delete Role with Users' : 'Delete Role';
    const message =
      userCount && userCount > 0
        ? `⚠️ WARNING: This role is assigned to ${userCount} user(s).\n\nAre you sure you want to delete "${roleName}"?\n\nNote: Users with this role will need to be reassigned.`
        : `Are you sure you want to delete role "${roleName}"?`;

    const confirmed = await confirm(title, message, {
      type: 'danger',
      confirmText: 'Delete',
    });

    if (!confirmed) {
      return;
    }

    try {
      await deleteRole(roleId);
      toast.success('Role deleted successfully');
      onDataChange?.(); // Refresh other tabs
    } catch (error: unknown) {
      // Error already handled in deleteRole, but show user-friendly message
      const errorMessage = error.message || 'Failed to delete role';

      // Provide more context based on error type
      if (errorMessage.includes('protected')) {
        toast.error(
          'Cannot delete protected role. This role is critical for system functionality.'
        );
      } else if (
        errorMessage.includes('in use') ||
        errorMessage.includes('assigned')
      ) {
        toast.error(
          'Cannot delete role while it has assigned users. Please reassign users first.'
        );
      } else if (errorMessage.includes('permission')) {
        toast.error(
          'Insufficient permissions to delete this role. Only Super Admin can delete system roles.'
        );
      } else {
        toast.error(errorMessage);
      }
    }
  };

  const handleManagePermissions = (role: React.FormEvent) => {
    setManagingPermissionsRole(role);
    setShowManagePermissionsModal(true);
  };

  const handlePermissionsUpdated = () => {
    // Refresh roles to get updated permission counts
    fetchRoles();
    onDataChange?.(); // Refresh other tabs
  };

  if (loading) {
    return (
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-muted rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      {/* Header with Search & Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold">Roles Management</h2>
            <p className="text-sm text-muted-foreground mt-2">
              {totalCount} role{totalCount !== 1 ? 's' : ''} total
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Role
          </button>
        </div>

        {/* Search & Filters Row */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search roles by name, slug, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {/* Role Type Filter */}
          <select
            value={roleTypeFilter}
            onChange={(e) => {
              setRoleTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-4 py-2 border border-border rounded-md bg-background"
          >
            <option value="all">All Roles</option>
            <option value="system">System Roles</option>
            <option value="custom">Custom Roles</option>
          </select>
        </div>
      </div>

      {/* Roles List */}
      {roles.length === 0 ? (
        <div className="text-center py-12">
          <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-4">
            {searchQuery || roleTypeFilter !== 'all'
              ? 'No roles found matching your filters'
              : 'No roles found. Create your first role.'}
          </p>
          {!searchQuery && roleTypeFilter === 'all' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Create Role
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-4 mb-6">
            {roles.map((role) => (
              <RoleCard
                key={role.id}
                {...role}
                currentUserRole={currentUserRole}
                onEdit={handleEditRole}
                onDelete={handleDeleteRole}
                onManagePermissions={handleManagePermissions}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <div className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-border rounded hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>

                {/* Page Numbers */}
                <div className="flex items-center gap-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-1 rounded transition-colors ${
                          currentPage === pageNum
                            ? 'bg-primary text-primary-foreground'
                            : 'border border-border hover:bg-muted'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-border rounded hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Create Role Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card p-6 rounded-lg max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Create New Role</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Role Name
                </label>
                <input
                  type="text"
                  value={newRole.name}
                  onChange={(e) =>
                    setNewRole({ ...newRole, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-border rounded-md"
                  placeholder="e.g., Content Manager"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Slug (optional)
                </label>
                <input
                  type="text"
                  value={newRole.slug}
                  onChange={(e) =>
                    setNewRole({ ...newRole, slug: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-border rounded-md"
                  placeholder="e.g., content_manager"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                </label>
                <textarea
                  value={newRole.description}
                  onChange={(e) =>
                    setNewRole({ ...newRole, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-border rounded-md"
                  rows={3}
                  placeholder="Role description..."
                />
              </div>

              {/* ✅ Database-driven: System Role Option (Super Admin Only) */}
              {hasPermission('admin:super_access') && (
                <div className="border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20 p-4 rounded-md">
                  <div className="flex items-start gap-4">
                    <input
                      type="checkbox"
                      id="isSystemRole"
                      checked={(newRole as any).isSystem || false}
                      onChange={(e) =>
                        setNewRole({
                          ...newRole,
                          isSystem: e.target.checked,
                        } as any)
                      }
                      className="mt-2"
                    />
                    <div className="flex-1">
                      <label
                        htmlFor="isSystemRole"
                        className="font-medium text-sm cursor-pointer"
                      >
                        Create as System Role
                      </label>
                      <p className="text-xs text-muted-foreground mt-2">
                        System roles are available to all tenants. Only Super
                        Admins can create and manage system roles.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-border rounded-md hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateRole}
                  disabled={!newRole.name}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {showEditModal && editingRole && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card p-6 rounded-lg max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                {editingRole.isSystem ? 'Edit Role Description' : 'Edit Role'}
              </h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingRole(null);
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {editingRole.isSystem && (
                <div className="bg-blue-500/10 border border-blue-200 rounded-md p-4">
                  <p className="text-sm text-blue-800">
                    <strong>System Role:</strong> Slug is protected (used in
                    code). You can customize the name and description for your
                    tenant.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-2">
                  Role Name
                  {editingRole.isSystem && (
                    <span className="text-green-600 dark:text-green-400 ml-1">
                      (editable)
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={editingRole.name}
                  onChange={(e) =>
                    setEditingRole({ ...editingRole, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-border rounded-md focus:ring-2 focus:ring-primary"
                  placeholder={
                    editingRole.isSystem
                      ? 'e.g., Administrator, Team Leader, etc.'
                      : 'e.g., Manager'
                  }
                />
                {editingRole.isSystem && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Display name for your organization (slug: {editingRole.slug}
                    )
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                  {editingRole.isSystem && (
                    <span className="text-green-600 dark:text-green-400 ml-1">
                      (editable)
                    </span>
                  )}
                </label>
                <textarea
                  value={editingRole.description || ''}
                  onChange={(e) =>
                    setEditingRole({
                      ...editingRole,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-border rounded-md h-24 focus:ring-2 focus:ring-primary"
                  placeholder={
                    editingRole.isSystem
                      ? 'Add a custom description for your organization...'
                      : 'Role description...'
                  }
                />
                {editingRole.isSystem && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Customize how this role appears in your organization
                  </p>
                )}
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingRole(null);
                  }}
                  className="px-4 py-2 border border-border rounded-md hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateRole}
                  disabled={!editingRole.isSystem && !editingRole.name}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage Permissions Modal */}
      {showManagePermissionsModal && managingPermissionsRole && (
        <ManagePermissionsModal
          role={managingPermissionsRole}
          onClose={() => {
            setShowManagePermissionsModal(false);
            setManagingPermissionsRole(null);
          }}
          onSuccess={handlePermissionsUpdated}
        />
      )}
    </div>
  );
}

// ===== PERMISSIONS TAB =====
function PermissionsTab() {
  const [permissions, setPermissions] = useState<any[]>([]);
  const [grouped, setGrouped] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPermission, setNewPermission] = useState({
    name: '',
    description: '',
    resource: '',
    action: '',
  });
  const [creating, setCreating] = useState(false);

  // Pagination & Filters
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [resourceFilter, setResourceFilter] = useState('all');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [availableResources, setAvailableResources] = useState<
    Array<{ value: string; label: string }>
  >([]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1); // Reset to first page on search
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch permissions when filters change
  useEffect(() => {
    fetchPermissions();
  }, [currentPage, debouncedSearch, resourceFilter]);

  // Fetch available resources for filter
  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch('/api/rbac/permissions/resources', {
        credentials: 'include',
        headers,
      });

      if (response.ok) {
        const data = await response.json();
        setAvailableResources(data.data);
      }
    } catch (error) {
      logger.error('Failed to fetch resources:', error as Error);
    }
  };

  const fetchPermissions = async () => {
    try {
      setLoading(true);
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      // Build query params
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20',
      });

      if (debouncedSearch) {
        params.append('search', debouncedSearch);
      }

      if (resourceFilter !== 'all') {
        params.append('resource', resourceFilter);
      }

      const response = await fetch(
        `/api/rbac/permissions?${params.toString()}`,
        {
          credentials: 'include',
          headers,
        }
      );

      // Handle authentication errors
      if (response.status === 401) {
        toast.error('Session expired. Please login again.');
        localStorage.clear();
        window.location.href = '/auth/login?redirect=/admin/rbac';
        return;
      }

      if (response.status === 403) {
        toast.error('Unauthorized - Admin access required');
        return;
      }

      if (!response.ok) throw new Error('Failed to fetch permissions');

      const data = await response.json();
      setPermissions(data.data.permissions);
      setGrouped(data.data.grouped);
      setTotalPages(data.data.pagination.totalPages);
      setTotalCount(data.data.pagination.total);
    } catch (error: unknown) {
      logger.error('Failed to fetch permissions:', error as Error);
      if (error.message !== 'Failed to fetch permissions') {
        toast.error('Failed to load permissions. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePermission = async () => {
    if (
      !newPermission.name ||
      !newPermission.resource ||
      !newPermission.action
    ) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      setCreating(true);
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch('/api/rbac/permissions', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify(newPermission),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create permission');
      }

      toast.success('Permission created successfully');
      setShowCreateModal(false);
      setNewPermission({ name: '', description: '', resource: '', action: '' });
      await fetchPermissions();
    } catch (error: unknown) {
      logger.error('Failed to create permission:', error as Error);
      toast.error(error.message || 'Failed to create permission');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-card rounded-lg border border-border p-6 animate-pulse">
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <div key={i}>
              <div className="h-6 w-40 bg-muted rounded mb-4"></div>
              <div className="space-y-2">
                {[...Array(4)].map((_, j) => (
                  <div key={j} className="h-16 bg-muted rounded"></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      {/* Header with Search & Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold">Permissions Management</h2>
            <p className="text-sm text-muted-foreground mt-2">
              {totalCount} permission{totalCount !== 1 ? 's' : ''} total
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            <Plus className="w-4 h-4" />
            Create Permission
          </button>
        </div>

        {/* Search & Filters Row */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search permissions by name, resource, action..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {/* Resource Filter */}
          <select
            value={resourceFilter}
            onChange={(e) => {
              setResourceFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-4 py-2 border border-border rounded-md bg-background"
          >
            <option value="all">All Resources</option>
            {availableResources.map((resource) => (
              <option key={resource.value} value={resource.value}>
                {resource.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Permissions List */}
      {permissions.length === 0 ? (
        <div className="text-center py-12">
          <Key className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-4">
            {searchQuery || resourceFilter !== 'all'
              ? 'No permissions found matching your filters'
              : 'No permissions found. Create your first permission or run the seed script.'}
          </p>
          {!searchQuery && resourceFilter === 'all' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Create Permission
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-6 mb-6">
            {Object.entries(grouped).map(([resource, perms]: [string, any]) => (
              <PermissionCategory
                key={resource}
                category={resource}
                permissions={perms}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <div className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-border rounded hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>

                {/* Page Numbers */}
                <div className="flex items-center gap-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-1 rounded transition-colors ${
                          currentPage === pageNum
                            ? 'bg-primary text-primary-foreground'
                            : 'border border-border hover:bg-muted'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-border rounded hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Create Permission Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card p-6 rounded-lg max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Create New Permission</h3>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewPermission({
                    name: '',
                    description: '',
                    resource: '',
                    action: '',
                  });
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newPermission.name}
                  onChange={(e) =>
                    setNewPermission({ ...newPermission, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-border rounded-md"
                  placeholder="e.g., View Users"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Resource <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newPermission.resource}
                  onChange={(e) =>
                    setNewPermission({
                      ...newPermission,
                      resource: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-border rounded-md"
                  placeholder="e.g., user, role, permission"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Action <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newPermission.action}
                  onChange={(e) =>
                    setNewPermission({
                      ...newPermission,
                      action: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-border rounded-md"
                  placeholder="e.g., read, write, delete"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                </label>
                <textarea
                  value={newPermission.description}
                  onChange={(e) =>
                    setNewPermission({
                      ...newPermission,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-border rounded-md h-20"
                  placeholder="Describe what this permission allows..."
                />
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewPermission({
                      name: '',
                      description: '',
                      resource: '',
                      action: '',
                    });
                  }}
                  className="px-4 py-2 border border-border rounded-md hover:bg-muted"
                  disabled={creating}
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreatePermission}
                  disabled={
                    creating ||
                    !newPermission.name ||
                    !newPermission.resource ||
                    !newPermission.action
                  }
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
                >
                  {creating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Create
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== USERS TAB =====
function UsersTab({ onDataChange, confirm }: { onDataChange?: () => void; confirm: unknown}) {
  const { hasPermission } = usePermissions();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  // Pagination & Filters
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1); // Reset to first page on search
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch users when filters change
  useEffect(() => {
    fetchUsers();
  }, [currentPage, debouncedSearch, roleFilter, statusFilter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      // Build query params
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20',
      });

      if (debouncedSearch) {
        params.append('search', debouncedSearch);
      }

      if (roleFilter !== 'all') {
        params.append('role', roleFilter);
      }

      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }

      const response = await fetch(`/api/rbac/users?${params.toString()}`, {
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        // Handle authentication errors
        if (response.status === 401) {
          toast.error('Session expired. Please login again.');
          // Clear storage
          localStorage.clear();
          // Redirect to login
          window.location.href = '/auth/login?redirect=/admin/rbac';
          return;
        }

        if (response.status === 403) {
          toast.error('Unauthorized - Admin access required');
          window.location.href = '/dashboard';
          return;
        }

        throw new Error('Failed to fetch users');
      }

      const data = await response.json();
      setUsers(data.data.users);
      setTotalPages(data.data.pagination.totalPages);
      setTotalCount(data.data.pagination.total);
    } catch (error: unknown) {
      logger.error('Failed to fetch users:', error as Error);

      // Don't show error if already redirecting
      if (error.message !== 'Failed to fetch users') {
        toast.error('Failed to load users. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAssignRole = (user: User) => {
    setSelectedUser(user);
    setShowAssignModal(true);
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    const confirmed = await confirm(
      'Delete User',
      `Are you sure you want to delete user "${userName}"? This action cannot be undone and will remove all their data, roles, and permissions.`,
      { type: 'danger', confirmText: 'Delete' }
    );

    if (!confirmed) return;

    try {
      setDeletingUserId(userId);
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/rbac/users/${userId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json();
        logger.error('Delete user API error:', {
          status: response.status,
          statusText: response.statusText,
          errorData
        });
        throw new Error(errorData.error || 'Failed to delete user');
      }

      const result = await response.json();
      toast.success(result.message || 'User deleted successfully');
      
      // Refresh the users list
      fetchUsers();
      onDataChange?.(); // Refresh other tabs
    } catch (error: unknown) {
      logger.error('Error deleting user:', error as Error);
      toast.error(error.message || 'Failed to delete user');
    } finally {
      setDeletingUserId(null);
    }
  };

  const handleToggleStatus = async (userId: string, newStatus: boolean) => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/rbac/users/${userId}/toggle-status`, {
        method: 'PATCH',
        credentials: 'include',
        headers,
        body: JSON.stringify({ isActive: newStatus }),
      });

      // Handle authentication errors
      if (response.status === 401) {
        toast.error('Session expired. Please login again.');
        localStorage.clear();
        window.location.href = '/auth/login?redirect=/admin/rbac';
        return;
      }

      if (response.status === 403) {
        toast.error('Unauthorized - Admin access required');
        return;
      }

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update user status');
      }

      const data = await response.json();

      // Show success message
      toast.success(
        data.message ||
          `User ${newStatus ? 'activated' : 'deactivated'} successfully`
      );

      // Refresh users list
      fetchUsers();

      // Trigger overview refresh
      onDataChange?.();
    } catch (error: unknown) {
      logger.error('Failed to toggle user status:', error as Error);
      toast.error(error.message || 'Failed to update user status');
    }
  };

  if (loading) {
    return (
      <div className="bg-card rounded-lg border border-border p-6 animate-pulse">
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-muted rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      {/* Header with Search & Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold">User Access Management</h2>
            <p className="text-sm text-muted-foreground mt-2">
              {totalCount} user{totalCount !== 1 ? 's' : ''} total
            </p>
          </div>
        </div>

        {/* Search & Filters Row */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-4 py-2 border border-border rounded-md bg-background"
          >
            <option value="all">All Roles</option>
            <option value="super_admin">Super Admin</option>
            <option value="tenant_admin">Admin</option>
            <option value="organization_manager">Manager</option>
            <option value="member">User</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-4 py-2 border border-border rounded-md bg-background"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Users List */}
      {users.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            {searchQuery || roleFilter !== 'all' || statusFilter !== 'all'
              ? 'No users found matching your filters'
              : 'No users found'}
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3 mb-6">
            {users.map((user) => (
              <UserAccessCard
                key={user.id}
                {...user}
                onAssignRole={() => handleAssignRole(user)}
                onToggleStatus={handleToggleStatus}
                onDeleteUser={handleDeleteUser}
                isDeleting={deletingUserId === user.id}
                canDeleteUser={hasPermission('rbac:delete_user')}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <div className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-border rounded hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>

                {/* Page Numbers */}
                <div className="flex items-center gap-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-1 rounded transition-colors ${
                          currentPage === pageNum
                            ? 'bg-primary text-primary-foreground'
                            : 'border border-border hover:bg-muted'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-border rounded hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Assign Role Modal */}
      {showAssignModal && selectedUser && (
        <AssignRoleModal
          user={selectedUser}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedUser(null);
          }}
          onSuccess={() => {
            fetchUsers();
            setShowAssignModal(false);
            setSelectedUser(null);
            onDataChange?.(); // Refresh other tabs
          }}
        />
      )}

    </div>
  );
}

// ===== HELPER COMPONENTS =====
function StatCard({ icon, title, value, change, color }: any) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-500/100/10 text-blue-500',
    green: 'bg-green-500/100/10 text-green-500',
    purple: 'bg-purple-500/10 text-purple-500',
    orange: 'bg-orange-500/10 text-orange-500',
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-4 rounded-lg ${colorClasses[color]}`}>{icon}</div>
      </div>
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <p className="text-2xl font-bold mt-2">{value}</p>
      <p className="text-xs text-muted-foreground mt-2">{change}</p>
    </div>
  );
}

function ActivityItem({ action, details, actor, time, severity }: any) {
  // Color coding based on severity
  const getSeverityColor = (severity: string) => {
    switch (severity?.toUpperCase()) {
      case 'CRITICAL':
        return 'bg-red-500';
      case 'HIGH':
        return 'bg-orange-500';
      case 'MEDIUM':
        return 'bg-blue-500';
      case 'LOW':
        return 'bg-green-500';
      default:
        return 'bg-primary';
    }
  };

  return (
    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-muted/50 transition-colors">
      <div
        className={`w-2 h-2 rounded-full ${getSeverityColor(severity)} mt-2`}
      ></div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <p className="font-medium">{action}</p>
          {severity && (
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                severity === 'HIGH' || severity === 'CRITICAL'
                  ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                  : severity === 'MEDIUM'
                    ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                    : 'bg-green-500/10 text-green-600 dark:text-green-400'
              }`}
            >
              {severity}
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground mt-2">{details}</p>
        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
          {actor && (
            <>
              <span className="font-medium">{actor}</span>
              <span>•</span>
            </>
          )}
          <span>{new Date(time).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

// ===== MANAGE PERMISSIONS MODAL =====
function ManagePermissionsModal({ role, onClose, onSuccess }: any) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [permissionsData, setPermissionsData] = useState<any>(null);
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(
    new Set()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    fetchRolePermissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role.id]);

  const fetchRolePermissions = async () => {
    try {
      setLoading(true);
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/rbac/roles/${role.id}/permissions`, {
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 401) {
          throw new Error('Session expired. Please login again.');
        } else if (response.status === 403) {
          throw new Error(
            'You do not have permission to view role permissions.'
          );
        }
        throw new Error(errorData.error || 'Failed to fetch permissions');
      }

      const data = await response.json();

      if (!data.data || !data.data.permissions) {
        throw new Error('Invalid response format from server');
      }

      setPermissionsData(data.data);

      // Initialize selected permissions with currently assigned ones
      setSelectedPermissions(new Set(data.data.permissions.assigned || []));

      // Expand all categories by default
      setExpandedCategories(
        new Set(Object.keys(data.data.permissions.grouped || {}))
      );

      // Initialize permission dependency manager with permissions
      const depManager = getPermissionDependencyManager();
      const allPermissions = data.data.permissions.all || [];

      // Fetch dependencies from database
      const depsResponse = await fetch(`/api/rbac/dependencies`, {
        credentials: 'include',
        headers,
      });

      let dependencies = [];
      if (depsResponse.ok) {
        const depsData = await depsResponse.json();
        dependencies = depsData.data.dependencies || [];
      }

      depManager.initialize(allPermissions, dependencies);
    } catch (error: unknown) {
      logger.error('Failed to fetch permissions:', error as Error);
      toast.error(error.message || 'Failed to load permissions');
      // Close modal on critical error
      if (error.message.includes('Session expired')) {
        setTimeout(() => onClose(), 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    const previousPermissions = new Set(selectedPermissions);

    try {
      setSaving(true);

      // Optimistic update - close modal immediately
      const addedCount = Array.from(selectedPermissions).filter(
        (id) => !permissionsData.permissions.assigned.includes(id)
      ).length;
      const removedCount = permissionsData.permissions.assigned.filter(
        (id: string) => !selectedPermissions.has(id)
      ).length;

      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/rbac/roles/${role.id}/permissions`, {
        method: 'PUT',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          permissionIds: Array.from(selectedPermissions),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update permissions');
      }

      const result = await response.json();

      toast.success(
        `Permissions updated successfully! ${addedCount > 0 ? `Added ${addedCount}` : ''}${addedCount > 0 && removedCount > 0 ? ', ' : ''}${removedCount > 0 ? `Removed ${removedCount}` : ''}`,
        { duration: 4000 }
      );

      onSuccess();
      onClose();
    } catch (error: unknown) {
      logger.error('Failed to update permissions:', error as Error);
      // Rollback on error
      setSelectedPermissions(previousPermissions);
      toast.error(
        error.message || 'Failed to update permissions. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const togglePermission = (permissionId: string) => {
    const depManager = getPermissionDependencyManager();

    if (selectedPermissions.has(permissionId)) {
      // Deselecting - check for dependents
      const dependents = depManager.getDependents(permissionId);

      if (dependents.size > 0) {
        const depMessage = depManager.getDependentMessage(permissionId);
        toast.warning(depMessage || 'This will remove dependent permissions');
      }

      // Auto-deselect dependents
      const newSelected = depManager.autoDeselectDependents(
        selectedPermissions,
        permissionId
      );
      setSelectedPermissions(newSelected);
    } else {
      // Selecting - check for dependencies
      const dependencies = depManager.getDependencies(permissionId);

      if (dependencies.size > 0) {
        const depMessage = depManager.getDependencyMessage(permissionId);
        toast.info(depMessage || 'Required permissions auto-selected');
      }

      // Auto-select dependencies
      const newSelected = depManager.autoSelectDependencies(
        selectedPermissions,
        permissionId
      );
      setSelectedPermissions(newSelected);
    }
  };

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const selectAllInCategory = (category: string, permissions: unknown[]) => {
    const newSelected = new Set(selectedPermissions);
    permissions.forEach((perm) => {
      newSelected.add(perm.id);
    });
    setSelectedPermissions(newSelected);
  };

  const deselectAllInCategory = (category: string, permissions: unknown[]) => {
    const newSelected = new Set(selectedPermissions);
    permissions.forEach((perm) => {
      newSelected.delete(perm.id);
    });
    setSelectedPermissions(newSelected);
  };

  // Calculate change detection first (needed for keyboard shortcuts)
  const hasChanges =
    permissionsData &&
    (selectedPermissions.size !== permissionsData.permissions.assigned.length ||
      !Array.from(selectedPermissions).every((id) =>
        permissionsData.permissions.assigned.includes(id)
      ));

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Esc to close
      if (e.key === 'Escape') {
        onClose();
      }
      // Ctrl+Enter or Cmd+Enter to save
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key === 'Enter' &&
        hasChanges &&
        !saving
      ) {
        handleSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasChanges, saving]); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredGroupedPermissions = permissionsData
    ? Object.entries(permissionsData.permissions.grouped).reduce(
        (acc: unknown, [category, permissions]: [string, any]) => {
          const filtered = permissions.filter(
            (perm: any) =>
              searchQuery === '' ||
              perm.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              perm.resource.toLowerCase().includes(searchQuery.toLowerCase()) ||
              perm.action.toLowerCase().includes(searchQuery.toLowerCase())
          );
          if (filtered.length > 0) {
            acc[category] = filtered;
          }
          return acc;
        },
        {}
      )
    : {};

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Key className="w-5 h-5 text-primary" />
              Manage Permissions: {role.name}
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              {permissionsData
                ? `${selectedPermissions.size} of ${permissionsData.stats.total} permissions selected`
                : 'Loading...'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search permissions by name, resource, or action..."
              className="w-full pl-10 pr-4 py-2 border border-border rounded-md focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="h-24 bg-muted rounded animate-pulse"
                ></div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(filteredGroupedPermissions).map(
                ([category, permissions]: [string, any]) => {
                  const isExpanded = expandedCategories.has(category);
                  const categoryPermissions = permissions as any[];
                  const selectedCount = categoryPermissions.filter((p) =>
                    selectedPermissions.has(p.id)
                  ).length;
                  const allSelected = categoryPermissions.every((p) =>
                    selectedPermissions.has(p.id)
                  );
                  const someSelected = categoryPermissions.some((p) =>
                    selectedPermissions.has(p.id)
                  );

                  return (
                    <div
                      key={category}
                      className="border border-border rounded-lg overflow-hidden"
                    >
                      {/* Category Header */}
                      <div className="bg-muted/30 p-4 flex items-center justify-between">
                        <button
                          onClick={() => toggleCategory(category)}
                          className="flex items-center gap-2 flex-1 text-left"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                          <span className="font-semibold capitalize">
                            {category.replace(/_/g, ' ')}
                          </span>
                          <span
                            className={`text-sm font-medium ${
                              selectedCount === categoryPermissions.length
                                ? 'text-primary'
                                : selectedCount > 0
                                  ? 'text-amber-600'
                                  : 'text-muted-foreground'
                            }`}
                          >
                            ({selectedCount} of {categoryPermissions.length})
                          </span>
                        </button>
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              allSelected
                                ? deselectAllInCategory(
                                    category,
                                    categoryPermissions
                                  )
                                : selectAllInCategory(
                                    category,
                                    categoryPermissions
                                  )
                            }
                            className={`px-3 py-1 text-xs rounded-md transition-colors ${
                              allSelected
                                ? 'bg-primary text-primary-foreground'
                                : someSelected
                                  ? 'bg-primary/50 text-primary-foreground'
                                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
                            }`}
                          >
                            {allSelected ? 'Deselect All' : 'Select All'}
                          </button>
                        </div>
                      </div>

                      {/* Permissions List */}
                      {isExpanded && (
                        <div className="p-4 space-y-2">
                          {categoryPermissions.map((permission: any) => {
                            const isSelected = selectedPermissions.has(
                              permission.id
                            );
                            return (
                              <label
                                key={permission.id}
                                className={`flex items-center gap-4 p-4 rounded-md border cursor-pointer transition-all ${
                                  isSelected
                                    ? 'border-primary bg-primary/5'
                                    : 'border-border hover:border-primary/50 hover:bg-muted/50'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() =>
                                    togglePermission(permission.id)
                                  }
                                  className="w-4 h-4 text-primary focus:ring-primary rounded"
                                />
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-sm">
                                      {permission.name}
                                    </span>
                                    {permission.isSystem && (
                                      <span className="text-xs bg-blue-500/20 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded">
                                        System
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-2">
                                    {permission.description ||
                                      `${permission.action} ${permission.resource}`}
                                  </p>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }
              )}

              {Object.keys(filteredGroupedPermissions).length === 0 && (
                <div className="text-center py-12">
                  <Key className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    {searchQuery
                      ? 'No permissions found matching your search'
                      : 'No permissions available'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-muted-foreground">
              {hasChanges ? (
                <span className="text-amber-600 font-medium">
                  You have unsaved changes
                </span>
              ) : (
                <span>No changes</span>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-border rounded-md hover:bg-muted"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!hasChanges || saving}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
          <div className="text-xs text-muted-foreground text-center">
            <kbd className="px-2 py-1 bg-muted rounded text-xs">Esc</kbd> to
            close
            {hasChanges && !saving && (
              <>
                {' • '}
                <kbd className="px-2 py-1 bg-muted rounded text-xs">
                  Ctrl+Enter
                </kbd>{' '}
                to save
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== ROLE CARD =====
function RoleCard({
  id,
  name,
  slug,
  description,
  isSystem,
  isProtected,
  userCount,
  permissionCount,
  currentUserRole,
  onEdit,
  onDelete,
  onManagePermissions,
}: any) {
  const { hasPermission } = usePermissions();
  // ✅ Database-driven: Check permissions instead of role
  const isSuperAdmin = hasPermission('admin:super_access');
  const canDelete = !isProtected && (isSuperAdmin || !isSystem);
  const canEdit = true; // All admins can edit name/description

  return (
    <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/50 transition-colors">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
          <Shield className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold flex items-center gap-2">
            {name}
            {isSystem && (
              <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded">
                System
              </span>
            )}
            {isProtected && (
              <span className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-2 py-1 rounded">
                Protected
              </span>
            )}
          </h3>
          <p className="text-sm text-muted-foreground">{description || slug}</p>
          <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
            <span>{userCount || 0} users</span>
            <span>•</span>
            <span>{permissionCount || 0} permissions</span>
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() =>
            onManagePermissions({
              id,
              name,
              slug,
              description,
              isSystem,
              isProtected,
              permissionCount,
            })
          }
          className="px-4 py-2 text-sm border border-primary/20 text-primary rounded-md hover:bg-primary/10 transition-colors"
        >
          <Key className="w-4 h-4 inline mr-1" />
          Permissions
        </button>
        {canEdit && (
          <button
            onClick={() =>
              onEdit({ id, name, slug, description, isSystem, isProtected })
            }
            className="px-4 py-2 text-sm border border-border rounded-md hover:bg-muted transition-colors"
          >
            Edit
          </button>
        )}
        {canDelete && (
          <button
            onClick={() => onDelete(id, name, userCount)}
            className="px-4 py-2 text-sm border border-red-200 text-red-600 dark:text-red-400 rounded-md hover:bg-red-500/10 transition-colors"
          >
            Delete
          </button>
        )}
        {isProtected && (
          <button
            disabled
            title="This role is protected and cannot be deleted"
            className="px-4 py-2 text-sm border border-border bg-muted text-muted-foreground rounded-md cursor-not-allowed opacity-50"
          >
            🔒 Protected
          </button>
        )}
      </div>
    </div>
  );
}

function PermissionCategory({ category, permissions }: any) {
  return (
    <div>
      <h3 className="font-semibold mb-4 capitalize">
        {category.replace(/_/g, ' ')}
      </h3>
      <div className="space-y-2">
        {permissions.map((perm: any) => (
          <div
            key={perm.id}
            className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
          >
            <div>
              <p className="font-mono text-sm">{perm.name}</p>
              <p className="text-xs text-muted-foreground">
                {perm.description || `${perm.action} ${perm.resource}`}
              </p>
            </div>
            <span className="text-sm text-muted-foreground">
              {perm.assignedToRoles} roles
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function UserAccessCard({
  id,
  name,
  email,
  isActive,
  assignedRoles,
  directPermissions,
  totalPermissions,
  onAssignRole,
  onToggleStatus,
  onDeleteUser,
  isDeleting,
  canDeleteUser,
}: any) {
  const [isToggling, setIsToggling] = useState(false);

  const handleToggle = async () => {
    if (isToggling) return;
    setIsToggling(true);
    try {
      await onToggleStatus(id, !isActive);
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <div
      className={`flex items-center justify-between p-4 rounded-lg border transition-all ${
        isActive
          ? 'border-border hover:border-primary/50'
          : 'border-red-200 bg-red-50/50 dark:bg-red-950/20 dark:border-red-900'
      }`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center ${
            isActive ? 'bg-primary/10' : 'bg-red-100 dark:bg-red-900/30'
          }`}
        >
          <Users
            className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-red-600 dark:text-red-400'}`}
          />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p
              className={`font-medium ${!isActive && 'text-muted-foreground line-through'}`}
            >
              {name}
            </p>
            {!isActive && (
              <span className="text-xs bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-400 px-2 py-0.5 rounded-full">
                Inactive
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{email}</p>
          <div className="flex gap-2 mt-2">
            {assignedRoles.map((role: React.FormEvent) => (
              <span
                key={role.id}
                className="text-xs bg-primary/10 text-primary px-2 py-1 rounded"
              >
                {role.name}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium">{assignedRoles.length} roles</p>
          <p className="text-xs text-muted-foreground">
            {directPermissions.length} direct permissions
          </p>
        </div>

        {/* Status Toggle */}
        <button
          onClick={handleToggle}
          disabled={isToggling}
          className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
            isActive
              ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50'
              : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
          title={isActive ? 'Deactivate user' : 'Activate user'}
        >
          {isToggling ? (
            <span className="flex items-center gap-2">
              <span className="animate-spin">⏳</span>
              {isActive ? 'Deactivating...' : 'Activating...'}
            </span>
          ) : isActive ? (
            'Deactivate'
          ) : (
            'Activate'
          )}
        </button>

        {/* Manage Access */}
        <button
          onClick={onAssignRole}
          disabled={!isActive}
          className="px-4 py-2 text-sm border border-border rounded-md hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title={
            !isActive
              ? 'Activate user first to manage access'
              : 'Manage user access'
          }
        >
          Manage Access
        </button>

        {/* Delete User */}
        {canDeleteUser && (
          <button
            onClick={() => onDeleteUser(id, name)}
            disabled={isDeleting || !isActive}
            className="px-3 py-2 text-sm bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-md hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title={
              !isActive
                ? 'Activate user first to delete'
                : 'Delete user permanently'
            }
          >
            {isDeleting ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin">⏳</span>
                Deleting...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                Delete
              </span>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

function AssignRoleModal({ user, onClose, onSuccess }: any) {
  const { roles, loading } = useRoles({ autoFetch: true });
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [revoking, setRevoking] = useState<string | null>(null);

  const handleAssign = async () => {
    if (!selectedRoleId) return;

    try {
      setAssigning(true);
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/rbac/users/${user.id}/roles`, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          roleId: selectedRoleId,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to assign role');
      }

      toast.success('Role assigned successfully');
      setSelectedRoleId('');
      onSuccess();
    } catch (error: unknown) {
      logger.error('Failed to assign role:', error as Error);
      toast.error(error.message || 'Failed to assign role');
    } finally {
      setAssigning(false);
    }
  };

  const handleRevoke = async (roleId: string, roleName: string) => {
    const confirmed = await confirm(
      'Revoke Role',
      `Are you sure you want to revoke the "${roleName}" role from ${user.name}?`,
      { type: 'warning', confirmText: 'Revoke' }
    );

    if (!confirmed) {
      return;
    }

    try {
      setRevoking(roleId);
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(
        `/api/rbac/users/${user.id}/roles?roleId=${roleId}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers,
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to revoke role');
      }

      toast.success('Role revoked successfully');
      onSuccess();
    } catch (error: unknown) {
      logger.error('Failed to revoke role:', error as Error);
      toast.error(error.message || 'Failed to revoke role');
    } finally {
      setRevoking(null);
    }
  };

  // Filter out already assigned roles
  const availableRoles = roles.filter(
    (role) => !user.assignedRoles.some((ur: any) => ur.id === role.id)
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card p-6 rounded-lg max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">
            Manage Access for {user.name}
          </h3>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Current Roles */}
          {user.assignedRoles && user.assignedRoles.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-4">Current Roles</h4>
              <div className="space-y-2">
                {user.assignedRoles.map((role: React.FormEvent) => (
                  <div
                    key={role.id}
                    className="flex items-center justify-between p-4 rounded-md border border-border bg-muted/30"
                  >
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-primary" />
                      <span className="font-medium">{role.name}</span>
                      {role.isSystem && (
                        <span className="text-xs bg-blue-500/20 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded">
                          System
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleRevoke(role.id, role.name)}
                      disabled={revoking === role.id}
                      className="px-3 py-1 text-sm text-red-600 dark:text-red-400 border border-red-200 rounded hover:bg-red-500/10 disabled:opacity-50 flex items-center gap-2"
                    >
                      {revoking === role.id ? (
                        <>
                          <div className="w-3 h-3 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                          Revoking...
                        </>
                      ) : (
                        <>
                          <X className="w-3 h-3" />
                          Revoke
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Assign New Role */}
          <div>
            <h4 className="text-sm font-medium mb-4">Assign New Role</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Select Role
                </label>
                <select
                  value={selectedRoleId}
                  onChange={(e) => setSelectedRoleId(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-md"
                  disabled={loading || availableRoles.length === 0}
                >
                  <option value="">
                    {availableRoles.length === 0
                      ? 'No more roles available'
                      : 'Choose a role...'}
                  </option>
                  {availableRoles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                      {role.isSystem ? ' (System)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleAssign}
                disabled={
                  !selectedRoleId || assigning || availableRoles.length === 0
                }
                className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {assigning ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Assigning...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Assign Role
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Close Button */}
          <div className="flex justify-end pt-4 border-t border-border">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-border rounded-md hover:bg-muted"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== TEMPLATES TAB =====
function TemplatesTab({ 
  confirm, 
  permissions 
}: { 
  confirm: (title: string, message: string, options?: any) => Promise<boolean>;
  permissions: unknown;
}) {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);

  useEffect(() => {
    fetchTemplates();
  }, [selectedCategory]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const url =
        selectedCategory === 'all'
          ? '/api/rbac/templates'
          : `/api/rbac/templates?category=${selectedCategory}`;

      const response = await fetch(url, {
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch templates');
      }

      const data = await response.json();
      setTemplates(data.data || []);
    } catch (error: unknown) {
      logger.error('Error fetching templates:', error as Error);
      toast.error(error.message || 'Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoleFromTemplate = async (template: React.FormEvent) => {
    const roleName = prompt(
      `Enter a name for the new role (based on "${template.name}"):`,
      template.name
    );

    if (!roleName) return;

    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      // First, create the role
      const roleSlug = roleName.toLowerCase().replace(/\s+/g, '_');
      const createRoleResponse = await fetch('/api/rbac/roles', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          name: roleName,
          slug: roleSlug,
          description: template.description,
        }),
      });

      if (!createRoleResponse.ok) {
        throw new Error('Failed to create role');
      }

      const roleData = await createRoleResponse.json();
      const newRole = roleData.data;

      // Then, fetch permissions from the template and assign them
      const permissionsResponse = await fetch('/api/rbac/permissions', {
        credentials: 'include',
        headers,
      });

      if (permissionsResponse.ok) {
        const permsData = await permissionsResponse.json();
        const allPermissions = permsData.data?.all || [];

        // Match permissions by slug (resource:action)
        const templatePermissions = template.permissions || [];
        const permissionIds = allPermissions
          .filter((p: any) => {
            const permSlug = `${p.resource}:${p.action}`;
            return templatePermissions.includes(permSlug);
          })
          .map((p: any) => p.id);

        // Assign permissions to the new role
        if (permissionIds.length > 0) {
          await fetch(`/api/rbac/roles/${newRole.id}/permissions`, {
            method: 'PUT',
            credentials: 'include',
            headers,
            body: JSON.stringify({
              permissionIds,
            }),
          });
        }
      }

      toast.success(`Role "${roleName}" created successfully from template!`);
      fetchTemplates();
    } catch (error: unknown) {
      logger.error('Error creating role from template:', error as Error);
      toast.error(error.message || 'Failed to create role from template');
    }
  };

  const handleCreateTemplate = async (templateData: any) => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch('/api/rbac/templates', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify(templateData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create template');
      }

      toast.success('Template created successfully');
      setShowCreateModal(false);
      fetchTemplates();
    } catch (error: unknown) {
      logger.error('Error creating template:', error as Error);
      toast.error(error.message || 'Failed to create template');
    }
  };

  const handleEditTemplate = (template: React.FormEvent) => {
    setSelectedTemplate(template);
    setShowEditModal(true);
  };

  const handleUpdateTemplate = async (templateData: any) => {
    if (!selectedTemplate) return;

    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(
        `/api/rbac/templates/${selectedTemplate.id}`,
        {
          method: 'PUT',
          credentials: 'include',
          headers,
          body: JSON.stringify(templateData),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update template');
      }

      toast.success('Template updated successfully');
      setShowEditModal(false);
      setSelectedTemplate(null);
      fetchTemplates();
    } catch (error: unknown) {
      logger.error('Error updating template:', error as Error);
      toast.error(error.message || 'Failed to update template');
    }
  };

  const handleDeleteTemplate = async (templateId: string) => {
    const confirmed = await confirm(
      'Delete Template',
      'Are you sure you want to delete this template?',
      { type: 'danger', confirmText: 'Delete' }
    );

    if (!confirmed) {
      return;
    }

    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/rbac/templates/${templateId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete template');
      }

      toast.success('Template deleted successfully');
      fetchTemplates();
    } catch (error: unknown) {
      logger.error('Error deleting template:', error as Error);
      toast.error(error.message || 'Failed to delete template');
    }
  };

  const categories = [
    { value: 'all', label: 'All Templates' },
    { value: 'sales', label: 'Sales' },
    { value: 'support', label: 'Support' },
    { value: 'finance', label: 'Finance' },
    { value: 'operations', label: 'Operations' },
    { value: 'custom', label: 'Custom' },
  ];

  // Group templates by category
  const groupedTemplates = templates.reduce((acc: unknown, template) => {
    const category = template.category || 'custom';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(template);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <H2>Role Templates</H2>
          <p className="text-muted-foreground">
            Pre-configured role templates for quick role creation
          </p>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-border rounded-md bg-background"
          >
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Template
          </button>
        </div>
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-48 bg-muted rounded-lg animate-pulse"
            ></div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {selectedCategory === 'all' ? (
            // Show grouped by category
            Object.entries(groupedTemplates).map(
              ([category, categoryTemplates]: [string, any]) => (
                <div key={category}>
                  <h3 className="text-lg font-semibold mb-4 capitalize flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary" />
                    {category.replace('_', ' ')}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categoryTemplates.map((template: React.FormEvent) => (
                      <TemplateCard
                        key={template.id}
                        template={template}
                        onUseTemplate={handleCreateRoleFromTemplate}
                        onEdit={handleEditTemplate}
                        onDelete={handleDeleteTemplate}
                      />
                    ))}
                  </div>
                </div>
              )
            )
          ) : (
            // Show filtered category
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onUseTemplate={handleCreateRoleFromTemplate}
                  onEdit={handleEditTemplate}
                  onDelete={handleDeleteTemplate}
                />
              ))}
            </div>
          )}

          {templates.length === 0 && (
            <div className="text-center py-12 border border-dashed border-border rounded-lg">
              <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No templates found in this category
              </p>
            </div>
          )}
        </div>
      )}

      {/* Create Template Modal */}
      {showCreateModal && (
        <TemplateFormModal
          mode="create"
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateTemplate}
        />
      )}

      {/* Edit Template Modal */}
      {showEditModal && selectedTemplate && (
        <TemplateFormModal
          mode="edit"
          template={selectedTemplate}
          onClose={() => {
            setShowEditModal(false);
            setSelectedTemplate(null);
          }}
          onSave={handleUpdateTemplate}
        />
      )}

      {/* Confirmation Modal */}
      {ConfirmationModalComponent}
    </div>
  );
}

function TemplateCard({ template, onUseTemplate, onEdit, onDelete }: any) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-border rounded-lg p-4 hover:border-primary/50 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h4 className="font-semibold flex items-center gap-2">
            {template.name}
            {template.isPublic && (
              <span className="text-xs bg-blue-500/20 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded">
                Public
              </span>
            )}
          </h4>
          <p className="text-sm text-muted-foreground mt-2">
            {template.description}
          </p>
        </div>
      </div>

      <div className="mb-4">
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-sm text-primary hover:underline flex items-center gap-2"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3 h-3" />
              Hide {template.permissions.length} permissions
            </>
          ) : (
            <>
              <ChevronDown className="w-3 h-3" />
              Show {template.permissions.length} permissions
            </>
          )}
        </button>

        {expanded && (
          <div className="mt-2 p-2 bg-muted/50 rounded-md max-h-32 overflow-y-auto">
            <ul className="text-xs space-y-1">
              {template.permissions.map((perm: string, index: number) => (
                <li key={index} className="flex items-center gap-2">
                  <Key className="w-3 h-3 text-primary" />
                  <code className="font-mono">{perm}</code>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onUseTemplate(template)}
          className="flex-1 px-3 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors text-sm flex items-center justify-center gap-2"
        >
          <Plus className="w-3 h-3" />
          Use
        </button>
        <button
          onClick={() => onEdit(template)}
          className="px-3 py-2 border border-border rounded hover:bg-muted transition-colors text-sm"
          title="Edit Template"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(template.id)}
          className="px-3 py-2 border border-red-500/50 text-red-600 dark:text-red-400 rounded hover:bg-red-500/10 transition-colors text-sm"
          title="Delete Template"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
