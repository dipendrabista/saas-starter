/**
 * Permissions Explorer - Super Admin Only
 *
 * Interactive tool to explore which permission controls which UI element
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, H2, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import {
  Search,
  Shield,
  Eye,
  Copy,
  CheckCircle,
  Filter,
  BarChart3,
  FileText,
  Settings,
  Building2,
  Key,
} from 'lucide-react';
import { toast } from 'sonner';
import {
import { logger } from '@/lib/logger';
  COMPLETE_PERMISSION_MAPPINGS,
  MAPPING_STATS,
} from '@/lib/rbac/permission-ui-mappings';

interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description: string | null;
  isSystem: boolean;
}

interface PermissionMapping {
  page: string;
  uiElement: string;
  controls: string;
  example: string;
  icon: string;
}

// Comprehensive permission to UI mapping
const PERMISSION_MAPPINGS: Record<string, PermissionMapping> = {
  // Dashboard
  'dashboard:view': {
    page: 'Dashboard',
    uiElement: 'Page Access',
    controls: 'Access to dashboard page',
    example: 'Sidebar "Dashboard" link visibility',
    icon: 'layout',
  },
  'dashboard:view_admin': {
    page: 'Dashboard',
    uiElement: 'Admin Dashboard View',
    controls: 'Full admin dashboard with all statistics',
    example: 'Shows admin-specific stats and quick actions',
    icon: 'shield',
  },
  'dashboard:view_stats': {
    page: 'Dashboard',
    uiElement: 'Statistics Cards',
    controls: 'View statistics cards on dashboard',
    example: 'Users count, roles count, etc.',
    icon: 'chart',
  },

  // Audit Logs
  'audit:read': {
    page: 'Audit Logs',
    uiElement: 'Page Access',
    controls: 'Access to audit logs page',
    example: 'Sidebar "Audit Logs" link + page content',
    icon: 'file',
  },
  'audit:export': {
    page: 'Audit Logs',
    uiElement: 'Export Buttons',
    controls: 'Export audit data in CSV/JSON/Excel',
    example: '"Export" button in audit logs page',
    icon: 'download',
  },
  'audit:view_reports': {
    page: 'Audit Logs',
    uiElement: 'Reports Tab',
    controls: 'Access to Reports tab in audit page',
    example: '"Reports" tab button visibility',
    icon: 'file-text',
  },
  'audit:view_analytics': {
    page: 'Audit Logs',
    uiElement: 'Analytics Tab',
    controls: 'Access to Analytics tab with charts',
    example: '"Analytics" tab with visualizations',
    icon: 'chart',
  },
  'audit:search': {
    page: 'Audit Logs',
    uiElement: 'Search Box',
    controls: 'Search functionality for audit logs',
    example: 'Search input field at top of logs table',
    icon: 'search',
  },
  'audit:filter': {
    page: 'Audit Logs',
    uiElement: 'Filter Dropdowns',
    controls: 'Filter by category, severity, date range',
    example: 'Category, Severity, Date range dropdowns',
    icon: 'filter',
  },

  // Tenant Settings
  'tenant_settings:view_page': {
    page: 'Tenant Settings',
    uiElement: 'Page Access',
    controls: 'Access to tenant settings page',
    example: 'Sidebar "Tenant Settings" link + page access',
    icon: 'settings',
  },
  'tenant_settings:edit_name': {
    page: 'Tenant Settings',
    uiElement: 'Name Input Field',
    controls: 'Edit tenant name field',
    example: 'Tenant name input becomes editable (not readonly)',
    icon: 'edit',
  },
  'tenant_settings:edit_logo': {
    page: 'Tenant Settings',
    uiElement: 'Logo Upload',
    controls: 'Upload and change tenant logo',
    example: 'Logo upload button and preview area',
    icon: 'image',
  },
  'tenant_settings:edit_primary_color': {
    page: 'Tenant Settings',
    uiElement: 'Primary Color Picker',
    controls: 'Change primary brand color',
    example: 'Color picker input for primary color',
    icon: 'palette',
  },
  'tenant_settings:save_basic': {
    page: 'Tenant Settings',
    uiElement: 'Save Button',
    controls: 'Save basic information changes',
    example: '"Save Changes" button in basic info tab',
    icon: 'check',
  },

  // Organizations
  'organization:view_page': {
    page: 'Organizations',
    uiElement: 'Page Access',
    controls: 'Access to organizations page',
    example: 'Sidebar "Organizations" link + page content',
    icon: 'building',
  },
  'organization:create': {
    page: 'Organizations',
    uiElement: 'Create Button',
    controls: 'Create new organization',
    example: '"+ Create Organization" button',
    icon: 'plus',
  },
  'organization:update': {
    page: 'Organizations',
    uiElement: 'Edit Button',
    controls: 'Edit organization details',
    example: '"Edit" button on organization card',
    icon: 'edit',
  },
  'organization:delete': {
    page: 'Organizations',
    uiElement: 'Delete Button',
    controls: 'Delete organization',
    example: '"Delete" button on organization card',
    icon: 'trash',
  },
  'organization:view_members': {
    page: 'Organizations',
    uiElement: 'Members Tab',
    controls: 'View organization members',
    example: '"Members" tab and members list',
    icon: 'users',
  },
  'organization:invite_members': {
    page: 'Organizations',
    uiElement: 'Invite Button',
    controls: 'Invite new members to organization',
    example: '"+ Invite Member" button',
    icon: 'user-plus',
  },

  // RBAC
  'rbac:view_page': {
    page: 'RBAC',
    uiElement: 'Page Access',
    controls: 'Access to RBAC management page',
    example: 'Sidebar "RBAC Management" link + page',
    icon: 'key',
  },
  'rbac:view_roles_tab': {
    page: 'RBAC',
    uiElement: 'Roles Tab',
    controls: 'View Roles tab',
    example: '"Roles" tab button visibility',
    icon: 'shield',
  },
  'rbac:view_permissions_tab': {
    page: 'RBAC',
    uiElement: 'Permissions Tab',
    controls: 'View Permissions tab',
    example: '"Permissions" tab button visibility',
    icon: 'key',
  },
  'rbac:view_users_tab': {
    page: 'RBAC',
    uiElement: 'Users Tab',
    controls: 'View Users tab',
    example: '"Users" tab button visibility',
    icon: 'users',
  },
  'rbac_role:create': {
    page: 'RBAC - Roles',
    uiElement: 'Create Role Button',
    controls: 'Create new role',
    example: '"+ Create Role" button in Roles tab',
    icon: 'plus',
  },
  'rbac_role:edit': {
    page: 'RBAC - Roles',
    uiElement: 'Edit Role Button',
    controls: 'Edit role details',
    example: '"Edit" icon button on role card',
    icon: 'edit',
  },
  'rbac_role:delete': {
    page: 'RBAC - Roles',
    uiElement: 'Delete Role Button',
    controls: 'Delete role',
    example: '"Delete" icon button on role card',
    icon: 'trash',
  },
  'rbac_role:manage_permissions': {
    page: 'RBAC - Roles',
    uiElement: 'Manage Permissions Button',
    controls: 'Manage role permissions',
    example: '"Manage Permissions" button on role card',
    icon: 'settings',
  },
};

const PAGE_COLORS: Record<string, string> = {
  Dashboard: 'bg-green-100 text-green-800',
  'Audit Logs': 'bg-blue-100 text-blue-800',
  'Tenant Settings': 'bg-orange-100 text-orange-800',
  Organizations: 'bg-purple-100 text-purple-800',
  RBAC: 'bg-red-100 text-red-800',
  'RBAC - Roles': 'bg-pink-100 text-pink-800',
};

export default function PermissionsExplorer() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { hasPermission, isLoading: permissionsLoading } = usePermissions();

  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [filteredPermissions, setFilteredPermissions] = useState<Permission[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [pageFilter, setPageFilter] = useState('All');
  const [resourceFilter, setResourceFilter] = useState('All');
  const [mappingFilter, setMappingFilter] = useState('All'); // All, Mapped, Unmapped
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(21); // 3x7 grid
  const [selectedPermission, setSelectedPermission] =
    useState<Permission | null>(null);

  // ✅ Super Admin Only Access
  useEffect(() => {
    if (authLoading || permissionsLoading) return;

    if (!isAuthenticated || !user) {
      router.push('/auth/login');
      return;
    }

    // Only super admin can access
    if (!hasPermission('admin:super_access')) {
      router.push('/dashboard');
      toast.error('This page is only accessible to Super Admins');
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

  useEffect(() => {
    if (permissionsLoading) return;

    if (user && hasPermission('admin:super_access')) {
      fetchPermissions();
    }
  }, [user, hasPermission, permissionsLoading]);

  const fetchPermissions = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token');

      const response = await fetch('/api/rbac/permissions?limit=1000', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch permissions');

      const data = await response.json();
      logger.info('[Permissions Explorer] Fetched data:', data);
      logger.info('[Permissions Explorer] data.data structure:', {
        isArray: Array.isArray(data.data),
        type: typeof data.data,
        keys: data.data ? Object.keys(data.data) : 'null',
        sample: data.data,
      });

      // Check if data.data is array or object with permissions property
      let permsArray = [];
      if (Array.isArray(data.data)) {
        permsArray = data.data;
      } else if (
        data.data?.permissions &&
        Array.isArray(data.data.permissions)
      ) {
        permsArray = data.data.permissions;
      } else if (data.permissions && Array.isArray(data.permissions)) {
        permsArray = data.permissions;
      }

      logger.info(
        '[Permissions Explorer] Setting permissions:',
        permsArray.length
      );

      setPermissions(permsArray);
      setFilteredPermissions(permsArray);
    } catch (error) {
      logger.error('[Permissions Explorer] Error:', error as Error);
      toast.error('Failed to load permissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!Array.isArray(permissions)) {
      setFilteredPermissions([]);
      return;
    }

    let filtered = [...permissions];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.resource.toLowerCase().includes(query) ||
          p.action.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query) ||
          p.name.toLowerCase().includes(query)
      );
    }

    // Apply page filter
    if (pageFilter !== 'All') {
      filtered = filtered.filter((p) => {
        const mapping = getPermissionMapping(p);
        return mapping.page === pageFilter;
      });
    }

    // Apply resource filter
    if (resourceFilter !== 'All') {
      filtered = filtered.filter((p) => p.resource === resourceFilter);
    }

    // Apply mapping filter
    if (mappingFilter !== 'All') {
      if (mappingFilter === 'Mapped') {
        filtered = filtered.filter(
          (p) =>
            COMPLETE_PERMISSION_MAPPINGS[`${p.resource}:${p.action}`] ||
            PERMISSION_MAPPINGS[`${p.resource}:${p.action}`]
        );
      } else if (mappingFilter === 'Unmapped') {
        filtered = filtered.filter(
          (p) =>
            !COMPLETE_PERMISSION_MAPPINGS[`${p.resource}:${p.action}`] &&
            !PERMISSION_MAPPINGS[`${p.resource}:${p.action}`]
        );
      }
    }

    // Reset to first page when filters change
    setCurrentPage(1);
    setFilteredPermissions(filtered);
  }, [searchQuery, pageFilter, resourceFilter, mappingFilter, permissions]);

  const getPermissionMapping = (perm: Permission): PermissionMapping => {
    const key = `${perm.resource}:${perm.action}`;

    // Use complete auto-generated mappings (274 permissions!)
    if (COMPLETE_PERMISSION_MAPPINGS[key]) {
      return {
        ...COMPLETE_PERMISSION_MAPPINGS[key],
        icon: 'auto',
      };
    }

    // Fallback to manual mappings
    if (PERMISSION_MAPPINGS[key]) {
      return PERMISSION_MAPPINGS[key];
    }

    // Final fallback
    return {
      page: 'Other',
      uiElement: 'Not Mapped',
      controls:
        perm.description || `${perm.action} action for ${perm.resource}`,
      example: `Permission not yet mapped to UI`,
      icon: 'help',
    };
  };

  const uniquePages = React.useMemo(() => {
    if (!Array.isArray(permissions)) return ['All'];

    return [
      'All',
      ...Array.from(
        new Set(
          permissions
            .map((p) => getPermissionMapping(p).page)
            .filter((p) => p !== 'Unknown')
        )
      ),
    ];
  }, [permissions]);

  const uniqueResources = React.useMemo(() => {
    if (!Array.isArray(permissions)) return ['All'];

    return [
      'All',
      ...Array.from(new Set(permissions.map((p) => p.resource).sort())),
    ];
  }, [permissions]);

  // Paginated permissions
  const paginatedPermissions = React.useMemo(() => {
    if (!Array.isArray(filteredPermissions)) return [];

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredPermissions.slice(startIndex, endIndex);
  }, [filteredPermissions, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(
    (filteredPermissions?.length || 0) / itemsPerPage
  );

  const stats = React.useMemo(() => {
    const permsArray = Array.isArray(permissions) ? permissions : [];
    const filteredArray = Array.isArray(filteredPermissions)
      ? filteredPermissions
      : [];

    return {
      total: permsArray.length,
      filtered: filteredArray.length,
      mapped: permsArray.filter(
        (p) =>
          COMPLETE_PERMISSION_MAPPINGS[`${p.resource}:${p.action}`] ||
          PERMISSION_MAPPINGS[`${p.resource}:${p.action}`]
      ).length,
      unmapped: permsArray.filter(
        (p) =>
          !COMPLETE_PERMISSION_MAPPINGS[`${p.resource}:${p.action}`] &&
          !PERMISSION_MAPPINGS[`${p.resource}:${p.action}`]
      ).length,
    };
  }, [permissions, filteredPermissions]);

  const copyPermission = (perm: Permission) => {
    const text = `${perm.resource}:${perm.action}`;
    navigator.clipboard.writeText(text);
    toast.success(`Copied: ${text}`);
  };

  const exportPermissions = () => {
    const exportData = filteredPermissions.map((perm) => ({
      permission: `${perm.resource}:${perm.action}`,
      name: perm.name,
      description: perm.description,
      resource: perm.resource,
      action: perm.action,
      page: getPermissionMapping(perm).page,
      uiElement: getPermissionMapping(perm).uiElement,
      controls: getPermissionMapping(perm).controls,
    }));

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `permissions-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${exportData.length} permissions`);
  };

  const exportAsCSV = () => {
    const headers = [
      'Permission',
      'Name',
      'Description',
      'Resource',
      'Action',
      'Page',
      'UI Element',
    ];
    const rows = filteredPermissions.map((perm) => [
      `${perm.resource}:${perm.action}`,
      perm.name,
      perm.description || '',
      perm.resource,
      perm.action,
      getPermissionMapping(perm).page,
      getPermissionMapping(perm).uiElement,
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `permissions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${rows.length} permissions as CSV`);
  };

  if (authLoading || permissionsLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">
            Loading Permissions Explorer...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <H1 className="flex items-center gap-4 mb-2">
                <Shield className="h-8 w-8 text-primary" />
                Permissions Explorer
                <Badge variant="destructive">Super Admin Only</Badge>
              </H1>
              <P className="text-muted-foreground">
                Discover which permission controls which UI element
              </P>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={exportAsCSV}
                disabled={filteredPermissions.length === 0}
              >
                📊 Export CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={exportPermissions}
                disabled={filteredPermissions.length === 0}
              >
                📄 Export JSON
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/admin/rbac')}
              >
                ← Back to RBAC
              </Button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Permissions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {stats.total}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Showing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {stats.filtered}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Mapped to UI</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                {stats.mapped}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Not Mapped</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">
                {stats.unmapped}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="🔍 Search permissions... (resource, action, description)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Page Filters */}
            <div>
              <P className="text-sm font-semibold mb-2 text-muted-foreground">
                Filter by Page:
              </P>
              <div className="flex gap-2 flex-wrap">
                {uniquePages.map((page) => (
                  <button
                    key={page}
                    onClick={() => setPageFilter(page)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      pageFilter === page
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
            </div>

            {/* Resource Filters */}
            <div>
              <P className="text-sm font-semibold mb-2 text-muted-foreground">
                Filter by Resource:
              </P>
              <div className="flex gap-2 flex-wrap">
                {uniqueResources.slice(0, 15).map((resource) => (
                  <button
                    key={resource}
                    onClick={() => setResourceFilter(resource)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      resourceFilter === resource
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                    }`}
                  >
                    {resource}
                  </button>
                ))}
                {uniqueResources.length > 15 && (
                  <Badge variant="outline" className="px-3 py-1">
                    +{uniqueResources.length - 15} more
                  </Badge>
                )}
              </div>
            </div>

            {/* Mapping Status Filter */}
            <div>
              <P className="text-sm font-semibold mb-2 text-muted-foreground">
                Mapping Status:
              </P>
              <div className="flex gap-2">
                {['All', 'Mapped', 'Unmapped'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setMappingFilter(status)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      mappingFilter === status
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-purple-100 text-purple-800 hover:bg-purple-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Permissions Grid */}
        {!Array.isArray(filteredPermissions) ||
        filteredPermissions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <H2 className="text-muted-foreground mb-2">
                No permissions found
              </H2>
              <P className="text-muted-foreground">
                Try different search terms or filters
              </P>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Results Info */}
            <div className="mb-4 flex items-center justify-between">
              <P className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * itemsPerPage + 1}-
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredPermissions.length
                )}{' '}
                of {filteredPermissions.length} permissions
              </P>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  ← Previous
                </Button>
                <div className="flex items-center gap-2 px-3">
                  <span className="text-sm">
                    Page {currentPage} of {totalPages}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next →
                </Button>
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {paginatedPermissions.map((perm) => {
                const mapping = getPermissionMapping(perm);
                const isMapped =
                  COMPLETE_PERMISSION_MAPPINGS[
                    `${perm.resource}:${perm.action}`
                  ] || PERMISSION_MAPPINGS[`${perm.resource}:${perm.action}`];

                return (
                  <Card
                    key={perm.id}
                    className="cursor-pointer hover:shadow-lg transition-all hover:border-primary"
                    onClick={() => setSelectedPermission(perm)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <code className="text-sm font-mono text-primary break-all">
                          {perm.resource}:{perm.action}
                        </code>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyPermission(perm);
                          }}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                      <CardDescription className="text-xs mt-2">
                        {perm.description || 'No description'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge
                            className={
                              PAGE_COLORS[mapping.page] ||
                              'bg-muted text-muted-foreground'
                            }
                          >
                            {mapping.page}
                          </Badge>
                          {isMapped ? (
                            <Badge
                              variant="outline"
                              className="text-green-600 dark:text-green-400 border-green-600"
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Mapped
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="text-orange-600 border-orange-600"
                            >
                              Not Mapped
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <strong>Controls:</strong> {mapping.uiElement}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Bottom Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                >
                  First
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  ← Previous
                </Button>
                <div className="flex items-center gap-2 px-4">
                  <span className="text-sm font-medium">
                    Page {currentPage} of {totalPages}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next →
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                >
                  Last
                </Button>
              </div>
            )}
          </>
        )}

        {/* Detail Modal */}
        {selectedPermission && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedPermission(null)}
          >
            <Card
              className="max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <code className="text-lg font-mono text-primary">
                      {selectedPermission.resource}:{selectedPermission.action}
                    </code>
                    <CardDescription className="mt-2">
                      {selectedPermission.description || 'No description'}
                    </CardDescription>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelectedPermission(null)}
                  >
                    ✕
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {(() => {
                  const mapping = getPermissionMapping(selectedPermission);
                  return (
                    <>
                      {/* Location */}
                      <div>
                        <H2 className="text-base mb-2 flex items-center gap-2">
                          📍 Location
                        </H2>
                        <div className="bg-muted p-4 rounded-lg">
                          <strong>Page:</strong> {mapping.page}
                        </div>
                      </div>

                      {/* What it Controls */}
                      <div>
                        <H2 className="text-base mb-2 flex items-center gap-2">
                          🎨 UI Element Controlled
                        </H2>
                        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                          <div className="font-semibold text-blue-900 mb-2">
                            {mapping.uiElement}
                          </div>
                          <div className="text-sm text-blue-700">
                            {mapping.controls}
                          </div>
                        </div>
                      </div>

                      {/* Example */}
                      <div>
                        <H2 className="text-base mb-2 flex items-center gap-2">
                          💡 Example
                        </H2>
                        <div className="bg-green-50 p-4 rounded-lg text-sm text-green-800">
                          {mapping.example}
                        </div>
                      </div>

                      {/* Code Usage */}
                      <div>
                        <H2 className="text-base mb-2 flex items-center gap-2">
                          💻 Code Usage
                        </H2>
                        <pre className="bg-muted text-green-400 p-4 rounded-lg text-xs overflow-x-auto">
                          {`const { hasPermission } = usePermissions();

{hasPermission('${selectedPermission.resource}:${selectedPermission.action}') && (
  <Button onClick={handleAction}>
    Action
  </Button>
)}`}
                        </pre>
                      </div>

                      {/* How to Manage */}
                      <div>
                        <H2 className="text-base mb-2 flex items-center gap-2">
                          🔧 How to Grant/Revoke
                        </H2>
                        <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                          <li>
                            Go to{' '}
                            <a
                              href="/admin/rbac"
                              className="text-primary hover:underline"
                            >
                              /admin/rbac
                            </a>
                          </li>
                          <li>Select a role (e.g., "Tenant Administrator")</li>
                          <li>Click "Manage Permissions"</li>
                          <li>
                            Search for:{' '}
                            <code className="bg-muted px-2 py-1 rounded text-xs">
                              {selectedPermission.resource}:
                              {selectedPermission.action}
                            </code>
                          </li>
                          <li>Check/uncheck to grant/revoke</li>
                          <li>Click "Save"</li>
                          <li>UI updates immediately!</li>
                        </ol>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button
                          onClick={() => copyPermission(selectedPermission)}
                          className="flex-1"
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Permission Name
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            router.push('/admin/rbac');
                            setSelectedPermission(null);
                          }}
                          className="flex-1"
                        >
                          Manage in RBAC
                        </Button>
                      </div>
                    </>
                  );
                })()}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
