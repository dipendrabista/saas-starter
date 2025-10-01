'use client';

import { useState, useEffect } from 'react';

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  userCount: number;
  isSystem: boolean;
  createdAt: string;
}

interface RoleStats {
  total: number;
  system: number;
  custom: number;
  totalPermissions: number;
}

export default function RoleManagementPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [stats, setStats] = useState<RoleStats>({
    total: 0,
    system: 0,
    custom: 0,
    totalPermissions: 0,
  });
  const [availablePermissions, setAvailablePermissions] = useState<string[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSystemFilter, setIsSystemFilter] = useState<string>('');

  // Fetch roles from API
  const fetchRoles = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (isSystemFilter !== '') params.append('isSystem', isSystemFilter);

      const response = await fetch(`/api/admin/roles?${params.toString()}`);
      const data = await response.json();

      if (data.success) {
        setRoles(data.data.roles);
        setStats(data.data.stats);
        setAvailablePermissions(data.data.availablePermissions);
      } else {
        setError(data.error || 'Failed to fetch roles');
      }
    } catch (err) {
      setError('Failed to fetch roles');
      console.error('Error fetching roles:', err);
    } finally {
      setLoading(false);
    }
  };

  // Delete role
  const deleteRole = async (roleId: string) => {
    if (!confirm('Are you sure you want to delete this role?')) return;

    try {
      const response = await fetch(`/api/admin/roles?id=${roleId}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (data.success) {
        await fetchRoles(); // Refresh the list
      } else {
        alert(data.error || 'Failed to delete role');
      }
    } catch (err) {
      alert('Failed to delete role');
      console.error('Error deleting role:', err);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, [searchTerm, isSystemFilter]);

  const getPermissionBadgeColor = (permission: string) => {
    if (permission.includes('create'))
      return 'bg-green-500/10 text-green-500 border-green-500/20';
    if (permission.includes('read'))
      return 'bg-primary/10 text-primary border-primary/20';
    if (permission.includes('update'))
      return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    if (permission.includes('delete'))
      return 'bg-destructive/10 text-destructive border-destructive/20';
    if (permission.includes('manage'))
      return 'bg-secondary/10 text-secondary border-secondary/20';
    return 'bg-muted text-muted-foreground border-muted';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading roles...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-destructive text-xl mb-4">⚠️</div>
          <p className="text-destructive mb-4">{error}</p>
          <button
            onClick={fetchRoles}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="p-6">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Role Management
              </h1>
              <p className="text-muted-foreground">
                Manage roles and their permissions in your application.
              </p>
            </div>
            <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90">
              Add Role
            </button>
          </div>

          {/* Search and Filters */}
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Search
                </label>
                <input
                  type="text"
                  placeholder="Search by name or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Type
                </label>
                <select
                  value={isSystemFilter}
                  onChange={(e) => setIsSystemFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
                >
                  <option value="">All Types</option>
                  <option value="true">System Roles</option>
                  <option value="false">Custom Roles</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setIsSystemFilter('');
                  }}
                  className="w-full bg-secondary text-secondary-foreground px-4 py-2 rounded-lg hover:bg-secondary/90"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Total Roles
                </h3>
                <div className="h-4 w-4 bg-primary rounded"></div>
              </div>
              <div className="text-2xl font-bold mt-2 text-foreground">
                {stats.total}
              </div>
              <p className="text-xs text-muted-foreground">All roles</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-muted-foreground">
                  System Roles
                </h3>
                <div className="h-4 w-4 bg-green-500 rounded"></div>
              </div>
              <div className="text-2xl font-bold mt-2 text-foreground">
                {stats.system}
              </div>
              <p className="text-xs text-muted-foreground">Core roles</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Custom Roles
                </h3>
                <div className="h-4 w-4 bg-secondary rounded"></div>
              </div>
              <div className="text-2xl font-bold mt-2 text-foreground">
                {stats.custom}
              </div>
              <p className="text-xs text-muted-foreground">User created</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Total Permissions
                </h3>
                <div className="h-4 w-4 bg-orange-500 rounded"></div>
              </div>
              <div className="text-2xl font-bold mt-2 text-foreground">
                {stats.totalPermissions}
              </div>
              <p className="text-xs text-muted-foreground">
                Unique permissions
              </p>
            </div>
          </div>

          {/* Roles List */}
          <div className="grid gap-6 md:grid-cols-2">
            {roles.map((role) => (
              <div
                key={role.id}
                className="bg-card border border-border rounded-lg"
              >
                <div className="p-6 border-b border-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="h-5 w-5 bg-primary rounded"></div>
                      <h2 className="text-lg font-semibold text-foreground">
                        {role.name}
                      </h2>
                      {role.isSystem && (
                        <span className="bg-muted text-muted-foreground px-2 py-1 rounded text-xs">
                          System
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="p-2 hover:bg-muted rounded text-foreground">
                        Edit
                      </button>
                      {!role.isSystem && (
                        <button
                          onClick={() => deleteRole(role.id)}
                          className="p-2 hover:bg-destructive/10 rounded text-destructive"
                          disabled={role.userCount > 0}
                          title={
                            role.userCount > 0
                              ? 'Cannot delete role assigned to users'
                              : 'Delete role'
                          }
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-muted-foreground mt-2">
                    {role.description}
                  </p>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center space-x-2">
                    <div className="h-4 w-4 bg-muted rounded"></div>
                    <span className="text-sm text-muted-foreground">
                      {role.userCount} user{role.userCount !== 1 ? 's' : ''}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium mb-2">Permissions</h4>
                    <div className="flex flex-wrap gap-1">
                      {role.permissions.map((permission) => (
                        <span
                          key={permission}
                          className={`text-xs px-2 py-1 rounded ${getPermissionBadgeColor(permission)}`}
                        >
                          {permission}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
