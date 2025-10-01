/**
 * Role Management Component
 *
 * Comprehensive role management interface with permission assignment.
 * Copy this file to your new project for role management functionality.
 */

'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, H2, H3, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import {
  Shield,
  Plus,
  Edit,
  Trash2,
  Key,
  Users,
  Search,
  Filter,
  Check,
  X,
  Lock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { authorizationService } from '@/lib/auth/authorization';
import type { AuthUser } from '@/lib/auth/types';

interface Role {
  id: string;
  name: string;
  slug: string;
  description?: string;
  isSystem: boolean;
  isActive: boolean;
  projectId?: string;
  organizationId?: string;
  rolePermissions: {
    id: string;
    permission: {
      id: string;
      name: string;
      resource: string;
      action: string;
      description?: string;
    };
  }[];
}

interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description?: string;
  isSystem: boolean;
  isActive: boolean;
}

interface RoleManagementProps {
  projectId?: string;
  organizationId?: string;
  className?: string;
}

export function RoleManagement({
  projectId,
  organizationId,
  className,
}: RoleManagementProps) {
  const { user: currentUser, checkPermission, isAdmin } = useAuth();
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  // Load roles and permissions
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [rolesData, permissionsData] = await Promise.all([
        authorizationService.getProjectRoles(projectId || ''),
        authorizationService.getProjectPermissions(projectId || ''),
      ]);

      setRoles(rolesData);
      setPermissions(permissionsData);
    } catch (error) {
      console.error('Error loading roles and permissions:', error);
      setError('Failed to load roles and permissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      loadData();
    }
  }, [projectId]);

  // Handle search
  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  // Filter roles based on search
  const filteredRoles = roles.filter(
    (role) =>
      role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle role selection
  const handleRoleSelect = (roleId: string) => {
    setSelectedRoles((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId]
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectedRoles.length === filteredRoles.length) {
      setSelectedRoles([]);
    } else {
      setSelectedRoles(filteredRoles.map((r) => r.id));
    }
  };

  // Handle edit role
  const handleEditRole = (role: Role) => {
    setEditingRole(role);
    setShowEditModal(true);
  };

  // Handle delete role
  const handleDeleteRole = async (roleId: string) => {
    const role = roles.find((r) => r.id === roleId);
    if (!role) return;

    if (role.isSystem) {
      alert('System roles cannot be deleted');
      return;
    }

    if (!confirm(`Are you sure you want to delete the role "${role.name}"?`))
      return;

    try {
      // Implement delete role logic
      await loadData();
    } catch (error) {
      console.error('Error deleting role:', error);
      setError('Failed to delete role');
    }
  };

  // Handle bulk actions
  const handleBulkAction = async (action: string) => {
    if (selectedRoles.length === 0) return;

    try {
      // Implement bulk action logic
      setSelectedRoles([]);
      await loadData();
    } catch (error) {
      console.error('Error performing bulk action:', error);
      setError('Failed to perform bulk action');
    }
  };

  // Check permissions
  const canCreateRole = checkPermission('role', 'create');
  const canEditRole = checkPermission('role', 'update');
  const canDeleteRole = checkPermission('role', 'delete');

  if (!isAdmin()) {
    return (
      <Card className={cn('border-destructive', className)}>
        <CardContent className="pt-6">
          <div className="text-center">
            <Shield className="h-12 w-12 text-destructive mx-auto mb-4" />
            <H3>Access Denied</H3>
            <P>You don't have permission to manage roles.</P>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <H1>Role Management</H1>
          <P className="text-muted-foreground">
            Manage roles and their permissions
          </P>
        </div>
        {canCreateRole && (
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Role
          </Button>
        )}
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search roles..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedRoles.length > 0 && (
        <Card className="border-primary">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <P className="text-primary font-medium">
                {selectedRoles.length} role(s) selected
              </P>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction('activate')}
                >
                  <Check className="h-4 w-4 mr-2" />
                  Activate
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction('deactivate')}
                >
                  <X className="h-4 w-4 mr-2" />
                  Deactivate
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction('delete')}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <P>Loading roles...</P>
          </div>
        ) : error ? (
          <div className="col-span-full text-center py-8">
            <div className="text-destructive mb-4">{error}</div>
            <Button onClick={loadData} variant="outline">
              Try Again
            </Button>
          </div>
        ) : filteredRoles.length === 0 ? (
          <div className="col-span-full text-center py-8">
            <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <H3>No roles found</H3>
            <P className="text-muted-foreground mb-4">
              {searchTerm
                ? 'No roles match your search criteria.'
                : 'Get started by creating your first role.'}
            </P>
            {canCreateRole && (
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Role
              </Button>
            )}
          </div>
        ) : (
          filteredRoles.map((role) => (
            <Card key={role.id} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <CardTitle className="text-lg">{role.name}</CardTitle>
                      {role.isSystem && (
                        <Lock className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <CardDescription>{role.description}</CardDescription>
                    <div className="flex items-center space-x-2 mt-2">
                      <Badge variant={role.isActive ? 'default' : 'secondary'}>
                        {role.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      {role.isSystem && <Badge variant="outline">System</Badge>}
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <input
                      type="checkbox"
                      checked={selectedRoles.includes(role.id)}
                      onChange={() => handleRoleSelect(role.id)}
                      className="rounded border-gray-300"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  {/* Permissions Count */}
                  <div className="flex items-center space-x-2">
                    <Key className="h-4 w-4 text-muted-foreground" />
                    <P className="text-sm text-muted-foreground">
                      {role.rolePermissions.length} permission(s)
                    </P>
                  </div>

                  {/* Sample Permissions */}
                  <div className="space-y-1">
                    {role.rolePermissions.slice(0, 3).map((rolePermission) => (
                      <div
                        key={rolePermission.id}
                        className="flex items-center space-x-2"
                      >
                        <div className="h-1.5 w-1.5 rounded-full bg-primary"></div>
                        <P className="text-xs text-muted-foreground">
                          {rolePermission.permission.resource}:
                          {rolePermission.permission.action}
                        </P>
                      </div>
                    ))}
                    {role.rolePermissions.length > 3 && (
                      <P className="text-xs text-muted-foreground">
                        +{role.rolePermissions.length - 3} more...
                      </P>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 pt-2 border-t">
                    {canEditRole && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditRole(role)}
                        className="flex-1"
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                    )}
                    {canDeleteRole && !role.isSystem && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteRole(role.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Permissions Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Key className="h-5 w-5 mr-2" />
            Available Permissions
          </CardTitle>
          <CardDescription>
            All permissions available in this project
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {permissions.map((permission) => (
              <div
                key={permission.id}
                className="flex items-center space-x-3 p-3 border rounded-lg"
              >
                <div className="h-2 w-2 rounded-full bg-primary"></div>
                <div className="flex-1">
                  <P className="text-sm font-medium">{permission.name}</P>
                  <P className="text-xs text-muted-foreground">
                    {permission.resource}:{permission.action}
                  </P>
                </div>
                {permission.isSystem && (
                  <Lock className="h-3 w-3 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
