'use client';

import { useState, useEffect } from 'react';

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
  roles: string[];
  isSystem: boolean;
  createdAt: string;
}

interface PermissionStats {
  total: number;
  system: number;
  custom: number;
  categories: number;
}

interface PermissionByCategory {
  category: string;
  permissions: Permission[];
  count: number;
}

export default function PermissionManagementPage() {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [stats, setStats] = useState<PermissionStats>({
    total: 0,
    system: 0,
    custom: 0,
    categories: 0,
  });
  const [permissionsByCategory, setPermissionsByCategory] = useState<
    PermissionByCategory[]
  >([]);
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [availableRoles, setAvailableRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isSystemFilter, setIsSystemFilter] = useState<string>('');

  // Fetch permissions from API
  const fetchPermissions = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (categoryFilter) params.append('category', categoryFilter);
      if (isSystemFilter !== '') params.append('isSystem', isSystemFilter);

      const response = await fetch(
        `/api/admin/permissions?${params.toString()}`
      );
      const data = await response.json();

      if (data.success) {
        setPermissions(data.data.permissions);
        setStats(data.data.stats);
        setPermissionsByCategory(data.data.permissionsByCategory);
        setAvailableCategories(data.data.availableCategories);
        setAvailableRoles(data.data.availableRoles);
      } else {
        setError(data.error || 'Failed to fetch permissions');
      }
    } catch (err) {
      setError('Failed to fetch permissions');
      console.error('Error fetching permissions:', err);
    } finally {
      setLoading(false);
    }
  };

  // Delete permission
  const deletePermission = async (permissionId: string) => {
    if (!confirm('Are you sure you want to delete this permission?')) return;

    try {
      const response = await fetch(
        `/api/admin/permissions?id=${permissionId}`,
        {
          method: 'DELETE',
        }
      );
      const data = await response.json();

      if (data.success) {
        await fetchPermissions(); // Refresh the list
      } else {
        alert(data.error || 'Failed to delete permission');
      }
    } catch (err) {
      alert('Failed to delete permission');
      console.error('Error deleting permission:', err);
    }
  };

  useEffect(() => {
    fetchPermissions();
  }, [searchTerm, categoryFilter, isSystemFilter]);

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-primary/10 text-primary border-primary/20';
      case 'USER':
        return 'bg-secondary/10 text-secondary border-secondary/20';
      case 'MODERATOR':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      default:
        return 'bg-muted text-muted-foreground border-muted';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading permissions...</p>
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
            onClick={fetchPermissions}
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
                Permission Management
              </h1>
              <p className="text-muted-foreground">
                Manage permissions and their assignments to roles.
              </p>
            </div>
            <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90">
              Add Permission
            </button>
          </div>

          {/* Search and Filters */}
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="grid gap-4 md:grid-cols-4">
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
                  Category
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
                >
                  <option value="">All Categories</option>
                  {availableCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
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
                  <option value="true">System Permissions</option>
                  <option value="false">Custom Permissions</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setCategoryFilter('');
                    setIsSystemFilter('');
                  }}
                  className="w-full bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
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
                  Total Permissions
                </h3>
                <div className="h-4 w-4 bg-primary rounded"></div>
              </div>
              <div className="text-2xl font-bold mt-2 text-foreground">
                {stats.total}
              </div>
              <p className="text-xs text-muted-foreground">All permissions</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-muted-foreground">
                  System Permissions
                </h3>
                <div className="h-4 w-4 bg-green-500 rounded"></div>
              </div>
              <div className="text-2xl font-bold mt-2 text-foreground">
                {stats.system}
              </div>
              <p className="text-xs text-muted-foreground">Core permissions</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Custom Permissions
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
                  Categories
                </h3>
                <div className="h-4 w-4 bg-orange-500 rounded"></div>
              </div>
              <div className="text-2xl font-bold mt-2 text-foreground">
                {stats.categories}
              </div>
              <p className="text-xs text-muted-foreground">
                Permission categories
              </p>
            </div>
          </div>

          {/* Permissions by Category */}
          {permissionsByCategory.map((categoryData) => (
            <div
              key={categoryData.category}
              className="bg-card border border-border rounded-lg"
            >
              <div className="p-6 border-b border-border">
                <div className="flex items-center space-x-2">
                  <div className="h-4 w-4 bg-primary rounded"></div>
                  <h2 className="text-xl font-semibold text-foreground">
                    {categoryData.category}
                  </h2>
                  <span className="bg-muted text-muted-foreground px-2 py-1 rounded text-sm">
                    {categoryData.count} permissions
                  </span>
                </div>
                <p className="text-muted-foreground mt-1">
                  Permissions related to {categoryData.category.toLowerCase()}
                </p>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {categoryData.permissions.map((permission) => (
                    <div
                      key={permission.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-medium">{permission.name}</h3>
                          {permission.isSystem && (
                            <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs">
                              System
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          {permission.description}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {permission.roles.map((role) => (
                            <span
                              key={role}
                              className={`text-xs px-2 py-1 rounded ${getRoleBadgeColor(role)}`}
                            >
                              {role}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button className="p-2 hover:bg-gray-100 rounded">
                          Edit
                        </button>
                        {!permission.isSystem && (
                          <button
                            onClick={() => deletePermission(permission.id)}
                            className="p-2 hover:bg-gray-100 rounded text-red-600"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
