/**
 * Permission Management Component
 *
 * Comprehensive permission management interface with resource-based organization.
 * Copy this file to your new project for permission management functionality.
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
  Key,
  Plus,
  Edit,
  Trash2,
  Shield,
  Search,
  Filter,
  Check,
  X,
  Lock,
  Database,
  User,
  Settings,
  FileText,
  BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { authorizationService } from '@/lib/auth/authorization';
import type { AuthUser } from '@/lib/auth/types';

interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description?: string;
  conditions?: Record<string, any>;
  isSystem: boolean;
  isActive: boolean;
  projectId?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface PermissionGroup {
  resource: string;
  permissions: Permission[];
  icon: React.ReactNode;
  description: string;
}

interface PermissionManagementProps {
  projectId?: string;
  className?: string;
}

// Resource icons mapping
const RESOURCE_ICONS: Record<string, React.ReactNode> = {
  user: <User className="h-4 w-4" />,
  role: <Shield className="h-4 w-4" />,
  permission: <Key className="h-4 w-4" />,
  project: <Database className="h-4 w-4" />,
  organization: <Database className="h-4 w-4" />,
  subscription: <BarChart3 className="h-4 w-4" />,
  settings: <Settings className="h-4 w-4" />,
  content: <FileText className="h-4 w-4" />,
  default: <Key className="h-4 w-4" />,
};

// Resource descriptions
const RESOURCE_DESCRIPTIONS: Record<string, string> = {
  user: 'User account and profile management',
  role: 'Role-based access control',
  permission: 'Permission and authorization management',
  project: 'Project configuration and settings',
  organization: 'Organization and team management',
  subscription: 'Subscription and billing management',
  settings: 'Application settings and configuration',
  content: 'Content and data management',
  default: 'General application permissions',
};

export function PermissionManagement({
  projectId,
  className,
}: PermissionManagementProps) {
  const { user: currentUser, checkPermission, isAdmin } = useAuth();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(
    null
  );
  const [selectedResource, setSelectedResource] = useState<string>('all');

  // Load permissions
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const permissionsData = await authorizationService.getProjectPermissions(
        projectId || ''
      );
      setPermissions(permissionsData);
    } catch (error) {
      console.error('Error loading permissions:', error);
      setError('Failed to load permissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      loadData();
    }
  }, [projectId]);

  // Group permissions by resource
  const groupedPermissions = permissions.reduce(
    (groups, permission) => {
      const resource = permission.resource;
      if (!groups[resource]) {
        groups[resource] = [];
      }
      groups[resource].push(permission);
      return groups;
    },
    {} as Record<string, Permission[]>
  );

  // Get unique resources
  const resources = Object.keys(groupedPermissions).sort();

  // Handle search
  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  // Filter permissions based on search and resource
  const filteredPermissions = permissions.filter((permission) => {
    const matchesSearch =
      permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      permission.resource.toLowerCase().includes(searchTerm.toLowerCase()) ||
      permission.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      permission.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesResource =
      selectedResource === 'all' || permission.resource === selectedResource;

    return matchesSearch && matchesResource;
  });

  // Handle permission selection
  const handlePermissionSelect = (permissionId: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectedPermissions.length === filteredPermissions.length) {
      setSelectedPermissions([]);
    } else {
      setSelectedPermissions(filteredPermissions.map((p) => p.id));
    }
  };

  // Handle edit permission
  const handleEditPermission = (permission: Permission) => {
    setEditingPermission(permission);
    setShowEditModal(true);
  };

  // Handle delete permission
  const handleDeletePermission = async (permissionId: string) => {
    const permission = permissions.find((p) => p.id === permissionId);
    if (!permission) return;

    if (permission.isSystem) {
      alert('System permissions cannot be deleted');
      return;
    }

    if (
      !confirm(
        `Are you sure you want to delete the permission "${permission.name}"?`
      )
    )
      return;

    try {
      // Implement delete permission logic
      await loadData();
    } catch (error) {
      console.error('Error deleting permission:', error);
      setError('Failed to delete permission');
    }
  };

  // Handle bulk actions
  const handleBulkAction = async (action: string) => {
    if (selectedPermissions.length === 0) return;

    try {
      // Implement bulk action logic
      setSelectedPermissions([]);
      await loadData();
    } catch (error) {
      console.error('Error performing bulk action:', error);
      setError('Failed to perform bulk action');
    }
  };

  // Check permissions
  const canCreatePermission = checkPermission('permission', 'create');
  const canEditPermission = checkPermission('permission', 'update');
  const canDeletePermission = checkPermission('permission', 'delete');

  if (!isAdmin()) {
    return (
      <Card className={cn('border-destructive', className)}>
        <CardContent className="pt-6">
          <div className="text-center">
            <Shield className="h-12 w-12 text-destructive mx-auto mb-4" />
            <H3>Access Denied</H3>
            <P>You don't have permission to manage permissions.</P>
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
          <H1>Permission Management</H1>
          <P className="text-muted-foreground">
            Manage permissions and access controls
          </P>
        </div>
        {canCreatePermission && (
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Permission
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
                  placeholder="Search permissions..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
            <select
              value={selectedResource}
              onChange={(e) => setSelectedResource(e.target.value)}
              className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="all">All Resources</option>
              {resources.map((resource) => (
                <option key={resource} value={resource}>
                  {resource.charAt(0).toUpperCase() + resource.slice(1)}
                </option>
              ))}
            </select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedPermissions.length > 0 && (
        <Card className="border-primary">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <P className="text-primary font-medium">
                {selectedPermissions.length} permission(s) selected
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

      {/* Resource Groups */}
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <P>Loading permissions...</P>
        </div>
      ) : error ? (
        <div className="text-center py-8">
          <div className="text-destructive mb-4">{error}</div>
          <Button onClick={loadData} variant="outline">
            Try Again
          </Button>
        </div>
      ) : filteredPermissions.length === 0 ? (
        <div className="text-center py-8">
          <Key className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <H3>No permissions found</H3>
          <P className="text-muted-foreground mb-4">
            {searchTerm || selectedResource !== 'all'
              ? 'No permissions match your search criteria.'
              : 'Get started by creating your first permission.'}
          </P>
          {canCreatePermission && (
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Permission
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {resources.map((resource) => {
            const resourcePermissions = groupedPermissions[resource].filter(
              (permission) =>
                filteredPermissions.some((fp) => fp.id === permission.id)
            );

            if (resourcePermissions.length === 0) return null;

            return (
              <Card key={resource}>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    {RESOURCE_ICONS[resource] || RESOURCE_ICONS.default}
                    <span className="ml-2 capitalize">{resource}</span>
                    <Badge variant="outline" className="ml-2">
                      {resourcePermissions.length}
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    {RESOURCE_DESCRIPTIONS[resource] ||
                      RESOURCE_DESCRIPTIONS.default}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {resourcePermissions.map((permission) => (
                      <div
                        key={permission.id}
                        className="relative p-4 border rounded-lg hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <H3 className="text-sm font-medium">
                                {permission.name}
                              </H3>
                              {permission.isSystem && (
                                <Lock className="h-3 w-3 text-muted-foreground" />
                              )}
                            </div>
                            <P className="text-xs text-muted-foreground mb-2">
                              {permission.resource}:{permission.action}
                            </P>
                            {permission.description && (
                              <P className="text-xs text-muted-foreground">
                                {permission.description}
                              </P>
                            )}
                          </div>
                          <input
                            type="checkbox"
                            checked={selectedPermissions.includes(
                              permission.id
                            )}
                            onChange={() =>
                              handlePermissionSelect(permission.id)
                            }
                            className="rounded border-gray-300"
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge
                              variant={
                                permission.isActive ? 'default' : 'secondary'
                              }
                            >
                              {permission.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                            {permission.isSystem && (
                              <Badge variant="outline">System</Badge>
                            )}
                          </div>
                          <div className="flex items-center space-x-1">
                            {canEditPermission && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditPermission(permission)}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                            )}
                            {canDeletePermission && !permission.isSystem && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleDeletePermission(permission.id)
                                }
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Permission Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Permission Statistics</CardTitle>
          <CardDescription>
            Overview of permissions in this project
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {permissions.length}
              </div>
              <P className="text-sm text-muted-foreground">Total Permissions</P>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {permissions.filter((p) => p.isActive).length}
              </div>
              <P className="text-sm text-muted-foreground">Active</P>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {permissions.filter((p) => p.isSystem).length}
              </div>
              <P className="text-sm text-muted-foreground">System</P>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {resources.length}
              </div>
              <P className="text-sm text-muted-foreground">Resources</P>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
