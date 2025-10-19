/**
 * Super Admin - Tenant Users Management Page
 *
 * Page for super admins to manage users within a specific tenant.
 * Shows user information, roles, permissions, and management actions.
 */

'use client';

import React, { useState, useEffect } from 'react';
import { H1 } from '@/components/common/Typography';
import { useConfirmation } from '@/components/common/ConfirmationModal';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Badge } from '@/components/common/Badge';
import { Card } from '@/components/common/Card';
import {
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Eye,
  User,
  Users,
  Shield,
  Key,
  Calendar,
  Mail,
  Building2,
  ArrowLeft,
  MoreHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';
import { H1 } from '@/components/common/Typography';
import { logger } from '@/lib/logger';

interface TenantUser {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  emailVerified: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  userRoles: {
    id: string;
    role: {
      id: string;
      name: string;
      description: string;
      slug: string;
      isSystem: boolean;
    };
  }[];
  userPermissions: {
    id: string;
    permission: {
      id: string;
      name: string;
      description: string;
      resource: string;
      action: string;
    };
  }[];
}

interface TenantInfo {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  subdomain: string | null;
  isActive: boolean;
  subscription: string;
  userCount: number;
}

interface UserStats {
  totalUsers: number;
  activeUsers: number;
  adminUsers: number;
  regularUsers: number;
  recentUsers: number;
}

export default function TenantUsersPage() {
  const router = useRouter();
  const params = useParams();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { confirm, ConfirmationModal } = useConfirmation();
  const [tenantUsers, setTenantUsers] = useState<TenantUser[]>([]);
  const [tenantInfo, setTenantInfo] = useState<TenantInfo | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<
    'all' | 'active' | 'inactive'
  >('all');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<TenantUser | null>(null);

  const tenantId = params.id as string;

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

    if (tenantId) {
      fetchTenantInfo();
      fetchTenantUsers();
      fetchUserStats();
    }
  }, [user, isAuthenticated, authLoading, tenantId]);

  const fetchTenantInfo = async () => {
    try {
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
        throw new Error(errorData.error || 'Failed to fetch tenant info');
      }

      const data = await response.json();
      setTenantInfo(data.tenant);
    } catch (err) {
      logger.error('Error fetching tenant info:', err);
    }
  };

  const fetchTenantUsers = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(
        `/api/super-admin/tenants/${tenantId}/users`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch tenant users');
      }

      const data = await response.json();
      setTenantUsers(data.users || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      logger.error('Error fetching tenant users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserStats = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        logger.error('Authentication token not found');
        return;
      }

      const response = await fetch(
        `/api/super-admin/tenants/${tenantId}/users/stats`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch user stats');
      }

      const data = await response.json();
      setUserStats(data);
    } catch (err) {
      logger.error('Error fetching user stats:', err);
    }
  };

  const handleToggleUserStatus = async (
    userId: string,
    currentStatus: boolean
  ) => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      const response = await fetch(
        `/api/super-admin/tenants/${tenantId}/users/${userId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isActive: !currentStatus }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update user status');
      }

      toast.success(
        `User ${!currentStatus ? 'activated' : 'deactivated'} successfully`
      );
      fetchTenantUsers();
      fetchUserStats();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update user status'
      );
    }
  };

  const handleDeleteUser = async (userId: string) => {
    const confirmed = await confirm(
      'Delete User',
      'Are you sure you want to delete this user? This action cannot be undone.',
      { type: 'danger', confirmText: 'Delete' }
    );

    if (!confirmed) {
      return;
    }

    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      const response = await fetch(
        `/api/super-admin/tenants/${tenantId}/users/${userId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete user');
      }

      toast.success('User deleted successfully');
      fetchTenantUsers();
      fetchUserStats();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete user');
    }
  };

  const handleEditUser = (user: TenantUser) => {
    setEditingUser(user);
    setShowEditUserModal(true);
  };

  // Filter users based on search and filters
  const filteredUsers = tenantUsers.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = filterRole === 'all' || user.role === filterRole;
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'active' && user.isActive) ||
      (filterStatus === 'inactive' && !user.isActive);

    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'super_admin':
        return <Badge variant="destructive">Super Admin</Badge>;
      case 'tenant_admin':
        return <Badge variant="default">Admin</Badge>;
      case 'organization_manager':
        return <Badge variant="secondary">Manager</Badge>;
      case 'member':
        return <Badge variant="outline">User</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading tenant users...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'super_admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <div className="p-6 text-center">
            <h1 className="text-xl font-bold mb-2">Access Denied</h1>
            <p className="text-muted-foreground">
              You need super admin privileges to access this page.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/super-admin/tenants')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Tenants
          </Button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <H1 className="flex items-center gap-2">
              <Users className="h-8 w-8 text-primary" />
              {tenantInfo?.name} - Users
            </H1>
            <p className="text-muted-foreground mt-2">
              Manage users, roles, and permissions for this tenant
            </p>
            {tenantInfo && (
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  <span>{tenantInfo.slug}</span>
                </div>
                {tenantInfo.domain && (
                  <div className="flex items-center gap-2">
                    <span>{tenantInfo.domain}</span>
                  </div>
                )}
                <Badge variant={tenantInfo.isActive ? 'default' : 'secondary'}>
                  {tenantInfo.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            )}
          </div>
          <Button onClick={() => setShowAddUserModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {userStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Users
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {userStats.totalUsers}
                </p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Active Users
                </p>
                <p className="text-2xl font-bold text-green-500">
                  {userStats.activeUsers}
                </p>
              </div>
              <User className="h-8 w-8 text-green-500" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Admins
                </p>
                <p className="text-2xl font-bold text-blue-500">
                  {userStats.adminUsers}
                </p>
              </div>
              <Shield className="h-8 w-8 text-blue-500" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Regular Users
                </p>
                <p className="text-2xl font-bold text-muted-foreground">
                  {userStats.regularUsers}
                </p>
              </div>
              <User className="h-8 w-8 text-muted-foreground" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Recent Users
                </p>
                <p className="text-2xl font-bold text-orange-500">
                  {userStats.recentUsers}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-orange-500" />
            </div>
          </Card>
        </div>
      )}

      {/* Search and Filter */}
      <Card className="p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
            >
              <option value="all">All Roles</option>
              <option value="super_admin">Super Admin</option>
              <option value="tenant_admin">Admin</option>
              <option value="organization_manager">Manager</option>
              <option value="member">User</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Users List */}
      {error ? (
        <Card className="p-6">
          <div className="text-center">
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={fetchTenantUsers}>Try Again</Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredUsers.map((user) => (
            <Card key={user.id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {user.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                    {getRoleBadge(user.role)}
                    <Badge variant={user.isActive ? 'default' : 'secondary'}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      <span>{user.userRoles.length} roles</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Key className="h-4 w-4" />
                      <span>
                        {user.userPermissions?.length || 0} permissions
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Joined {new Date(user.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Roles and Permissions */}
                  <div className="space-y-2">
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">
                        Roles:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {user.userRoles.map((userRole) => (
                          <Badge
                            key={userRole.id}
                            variant="outline"
                            className="text-xs"
                          >
                            {userRole.role.name}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">
                        Permissions:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {user.userPermissions
                          ?.slice(0, 5)
                          .map((userPermission) => (
                            <Badge
                              key={userPermission.id}
                              variant="secondary"
                              className="text-xs"
                            >
                              {userPermission.permission.name}
                            </Badge>
                          )) || []}
                        {(user.userPermissions?.length || 0) > 5 && (
                          <Badge variant="secondary" className="text-xs">
                            +{(user.userPermissions?.length || 0) - 5} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditUser(user)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handleToggleUserStatus(user.id, user.isActive)
                    }
                  >
                    {user.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteUser(user.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          {filteredUsers.length === 0 && (
            <Card className="p-12">
              <div className="text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No users found
                </h3>
                <p className="text-muted-foreground">
                  {searchTerm || filterRole !== 'all' || filterStatus !== 'all'
                    ? 'Try adjusting your search or filter criteria.'
                    : 'No users have been added to this tenant yet.'}
                </p>
                {!searchTerm &&
                  filterRole === 'all' &&
                  filterStatus === 'all' && (
                    <Button
                      className="mt-4"
                      onClick={() => setShowAddUserModal(true)}
                    >
                      Add First User
                    </Button>
                  )}
              </div>
            </Card>
          )}
        </div>
      )}
      {ConfirmationModal}
    </div>
  );
}
