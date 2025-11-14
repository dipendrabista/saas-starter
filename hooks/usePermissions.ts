/**
 * usePermissions Hook - Database-Driven
 *
 * Fetches permissions from database instead of hardcoded constants
 * Dynamic permission checking for UI rendering and feature access
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from './useAuth';
import { ROLE_PERMISSIONS } from '@/lib/constants/roles';
import { logger } from '@/lib/logger';

export interface PermissionCheck {
  hasPermission: (permission: string | string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  canView: (feature: string) => boolean;
  canCreate: (resource: string) => boolean;
  canUpdate: (resource: string) => boolean;
  canDelete: (resource: string) => boolean;
  permissions: string[];
  role: string | null;
  isLoading: boolean;
  error: string | null;
}

export function usePermissions(): PermissionCheck {
  const { user } = useAuth();
  const [dbPermissions, setDbPermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch permissions from database
  useEffect(() => {
    if (!user?.id) {
      setDbPermissions([]);
      // Keep loading true until user is available to prevent premature permission checks
      return;
    }

    const fetchPermissions = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem('access_token');

        const response = await fetch('/api/rbac/user-permissions', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch permissions');
        }

        const data = await response.json();
        const fetchedPerms = data.data.permissions || [];
        setDbPermissions(fetchedPerms);
        setError(null);
      } catch (err) {
        console.error('❌ Error fetching permissions:', err);
        logger.error('Error fetching permissions:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        // Fallback to hardcoded permissions if database fetch fails
        const normalizedRole = user.role?.toUpperCase();
        const fallbackPerms =
          ROLE_PERMISSIONS[normalizedRole as keyof typeof ROLE_PERMISSIONS] ||
          [];
        // Debug logging removed for production
        setDbPermissions(fallbackPerms);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPermissions();
  }, [user?.id, user?.role]);

  // Use database permissions, fallback to hardcoded if loading/error
  const permissions = useMemo(() => {
    if (dbPermissions.length > 0) {
      return dbPermissions;
    }

    // Fallback to hardcoded during loading or if db fetch failed
    if (!user?.role) return [];
    const normalizedRole = user.role.toUpperCase();
    return (
      ROLE_PERMISSIONS[normalizedRole as keyof typeof ROLE_PERMISSIONS] || []
    );
  }, [dbPermissions, user?.role]);

  const hasPermission = useCallback(
    (permission: string | string[]): boolean => {
      if (!user) return false;

      // Don't check permissions while still loading - return false to prevent premature checks
      if (isLoading) return false;


      // Super admin has all permissions
      if (permissions.includes('*:*')) return true;

      // Check for specific permission(s)
      return Array.isArray(permission) 
        ? permission.some((p) => checkSinglePermission(p, permissions))
        : checkSinglePermission(permission, permissions);
    },
    [user, isLoading, permissions]
  );

  const hasAllPermissions = (requiredPermissions: string[]): boolean => {
    if (!user) return false;
    if (permissions.includes('*:*')) return true;

    return requiredPermissions.every((permission) =>
      checkSinglePermission(permission, permissions)
    );
  };

  const hasAnyPermission = (requiredPermissions: string[]): boolean => {
    if (!user) return false;
    if (permissions.includes('*:*')) return true;

    return requiredPermissions.some((permission) =>
      checkSinglePermission(permission, permissions)
    );
  };

  const canView = (feature: string): boolean => {
    return hasPermission([
      `${feature}:read`,
      `${feature}:view`,
      `${feature}:*`,
    ]);
  };

  const canCreate = (resource: string): boolean => {
    return hasPermission([`${resource}:create`, `${resource}:*`]);
  };

  const canUpdate = (resource: string): boolean => {
    return hasPermission([`${resource}:update`, `${resource}:*`]);
  };

  const canDelete = (resource: string): boolean => {
    return hasPermission([`${resource}:delete`, `${resource}:*`]);
  };

  return {
    hasPermission,
    hasAllPermissions,
    hasAnyPermission,
    canView,
    canCreate,
    canUpdate,
    canDelete,
    permissions,
    role: user?.role || null,
    isLoading,
    error,
  };
}

// Helper function to check a single permission
function checkSinglePermission(
  required: string,
  userPermissions: string[]
): boolean {
  // Exact match
  if (userPermissions.includes(required)) return true;

  // Wildcard match (e.g., "user:*" matches "user:read")
  const [resource, action] = required.split(':');
  if (userPermissions.includes(`${resource}:*`)) return true;

  // Resource-level wildcard (e.g., "*:*")
  if (userPermissions.includes('*:*')) return true;

  return false;
}

// RBAC-specific permission checks
export function useRBACPermissions() {
  const { hasPermission, canView, canCreate, canUpdate, canDelete } =
    usePermissions();

  return {
    // Dashboard Access
    canViewRBACDashboard: hasPermission('rbac:view_dashboard'),

    // Roles
    canViewRoles: hasPermission('rbac:view_roles'),
    canCreateRole: hasPermission('rbac:create_role'),
    canEditRole: hasPermission('rbac:edit_role'),
    canDeleteRole: hasPermission('rbac:delete_role'),
    canCloneRole: hasPermission('rbac:clone_role'),

    // Permissions
    canViewPermissions: hasPermission('rbac:view_permissions'),
    canCreatePermission: hasPermission('rbac:create_permission'),
    canEditPermission: hasPermission('rbac:edit_permission'),
    canDeletePermission: hasPermission('rbac:delete_permission'),

    // User-Role Assignment
    canViewUsers: hasPermission('rbac:view_users'),
    canManageUsers: hasPermission('rbac:manage_users'),
    canAssignRole: hasPermission('rbac:assign_role'),
    canRevokeRole: hasPermission('rbac:revoke_role'),

    // Permission Assignment
    canAssignPermission: hasPermission('rbac:assign_permission'),
    canRevokePermission: hasPermission('rbac:revoke_permission'),

    // Templates
    canViewTemplates: hasPermission('rbac:view_templates'),
    canCreateTemplate: hasPermission('rbac:create_template'),
    canEditTemplate: hasPermission('rbac:edit_template'),
    canDeleteTemplate: hasPermission('rbac:delete_template'),

    // Export
    canExportData: hasPermission('rbac:export_data'),

    // Own Role/Permissions (for all users)
    canViewOwnRole: hasPermission(['rbac:view_own_role', 'rbac:view_roles']),
    canViewOwnPermissions: hasPermission([
      'rbac:view_own_permissions',
      'rbac:view_permissions',
    ]),
  };
}

// Audit-specific permission checks
export function useAuditPermissions() {
  const { hasPermission } = usePermissions();

  return {
    canViewAudit: hasPermission('audit:read'),
    canExportAudit: hasPermission('audit:export'),
    canViewReports: hasPermission('audit:view_reports'),
    canViewAnalytics: hasPermission('audit:view_analytics'),
  };
}

// User management permission checks
export function useUserPermissions() {
  const { hasPermission, canView, canCreate, canUpdate, canDelete } =
    usePermissions();

  return {
    canViewUsers: canView('user'),
    canCreateUser: canCreate('user'),
    canUpdateUser: canUpdate('user'),
    canDeleteUser: canDelete('user'),
    canInviteUser: hasPermission('user:invite'),
    canSuspendUser: hasPermission('user:suspend'),
    canActivateUser: hasPermission('user:activate'),
    canUpdateSelf: hasPermission('user:update_self'),
  };
}

// Organization permission checks (Enhanced with granular permissions)
export function useOrganizationPermissions() {
  const { hasPermission, canView, canCreate, canUpdate, canDelete } =
    usePermissions();

  return {
    // Basic CRUD
    canViewOrganization: canView('organization'),
    canCreateOrganization: canCreate('organization'),
    canUpdateOrganization: canUpdate('organization'),
    canDeleteOrganization: canDelete('organization'),

    // Page & List Access
    canViewOrganizationPage: hasPermission('organization:view_page'),
    canViewOrganizationList: hasPermission('organization:view_list'),
    canViewOrganizationDetails: hasPermission('organization:view_details'),
    canViewOwnOrganization: hasPermission('organization:view_own'),

    // Member Management
    canViewMembers: hasPermission('organization:view_members'),
    canInviteMembers: hasPermission('organization:invite_members'),
    canRemoveMembers: hasPermission('organization:remove_members'),
    canUpdateMemberRoles: hasPermission('organization:update_member_roles'),
    canViewMemberActivity: hasPermission('organization:view_member_activity'),

    // Settings
    canUpdateSettings: hasPermission('organization:update_settings'),
    canManageIntegrations: hasPermission('organization:manage_integrations'),
    canConfigureFeatures: hasPermission('organization:configure_features'),
    canUpdateBranding: hasPermission('organization:update_branding'),

    // Projects
    canViewProjects: hasPermission('organization:view_projects'),
    canCreateProjects: hasPermission('organization:create_projects'),
    canManageProjects: hasPermission('organization:manage_projects'),
    canDeleteProjects: hasPermission('organization:delete_projects'),

    // Teams
    canViewTeams: hasPermission('organization:view_teams'),
    canCreateTeams: hasPermission('organization:create_teams'),
    canManageTeams: hasPermission('organization:manage_teams'),
    canDeleteTeams: hasPermission('organization:delete_teams'),

    // RBAC
    canViewRoles: hasPermission('organization:view_roles'),
    canCreateRoles: hasPermission('organization:create_roles'),
    canManageRoles: hasPermission('organization:manage_roles'),
    canAssignPermissions: hasPermission('organization:assign_permissions'),

    // Analytics & Reports
    canViewAnalytics: hasPermission('organization:view_analytics'),
    canViewReports: hasPermission('organization:view_reports'),
    canExportData: hasPermission('organization:export_data'),
    canViewAuditLogs: hasPermission('organization:view_audit_logs'),

    // Navigation
    canSwitchOrganization: hasPermission('organization:switch'),
    canLeaveOrganization: hasPermission('organization:leave'),

    // Invitations
    canViewInvitations: hasPermission('organization:view_invitations'),
    canSendInvitations: hasPermission('organization:send_invitations'),
    canRevokeInvitations: hasPermission('organization:revoke_invitations'),
    canResendInvitations: hasPermission('organization:resend_invitations'),

    // Billing
    canViewBilling: hasPermission('organization:view_billing'),
    canManageBilling: hasPermission('organization:manage_billing'),

    // API & Webhooks
    canViewAPIKeys: hasPermission('organization:view_api_keys'),
    canManageAPIKeys: hasPermission('organization:manage_api_keys'),
    canViewWebhooks: hasPermission('organization:view_webhooks'),
    canManageWebhooks: hasPermission('organization:manage_webhooks'),

    // Status
    canArchiveOrganization: hasPermission('organization:archive'),
    canUnarchiveOrganization: hasPermission('organization:unarchive'),
    canViewArchivedOrganizations: hasPermission('organization:view_archived'),
  };
}

// Project permission checks
export function useProjectPermissions() {
  const { canView, canCreate, canUpdate, canDelete } = usePermissions();

  return {
    canViewProject: canView('project'),
    canCreateProject: canCreate('project'),
    canUpdateProject: canUpdate('project'),
    canDeleteProject: canDelete('project'),
  };
}

// Billing permission checks
export function useBillingPermissions() {
  const { hasPermission, canView, canUpdate } = usePermissions();

  return {
    canViewBilling: canView('billing'),
    canUpdateBilling: canUpdate('billing'),
    canViewSubscription: hasPermission('subscription:read'),
    canUpdateSubscription: hasPermission('subscription:update'),
    canCancelSubscription: hasPermission('subscription:cancel'),
  };
}

// Analytics permission checks
export function useAnalyticsPermissions() {
  const { hasPermission, canView } = usePermissions();

  return {
    canViewAnalytics: canView('analytics'),
    canExportAnalytics: hasPermission('analytics:export'),
  };
}

// RBAC Page permission checks
export function useRBACPagePermissions() {
  const { hasPermission } = usePermissions();

  return {
    // Page & Tabs
    canViewPage: hasPermission('rbac:view_page'),
    canViewOverview: hasPermission('rbac:view_stats'),
    canViewRolesTab: hasPermission('rbac:view_roles_tab'),
    canViewPermissionsTab: hasPermission('rbac:view_permissions_tab'),
    canViewUsersTab: hasPermission('rbac:view_users_tab'),
    canViewTemplatesTab: hasPermission('rbac:view_templates_tab'),

    // Roles
    canViewRoles: hasPermission('rbac_role:view_list'),
    canViewRoleDetails: hasPermission('rbac_role:view_details'),
    canCreateRole: hasPermission('rbac_role:create'),
    canCreateSystemRole: hasPermission('rbac_role:create_system_role'),
    canEditRole: hasPermission('rbac_role:edit'),
    canDeleteRole: hasPermission('rbac_role:delete'),
    canCloneRole: hasPermission('rbac_role:clone'),
    canManageRolePermissions: hasPermission('rbac_role:manage_permissions'),
    canViewRoleUsers: hasPermission('rbac_role:view_users'),
    canExportRoles: hasPermission('rbac_role:export'),

    // Permissions
    canViewPermissions: hasPermission('rbac_permission:view_list'),
    canViewPermissionDetails: hasPermission('rbac_permission:view_details'),
    canCreatePermission: hasPermission('rbac_permission:create'),
    canEditPermission: hasPermission('rbac_permission:edit'),
    canDeletePermission: hasPermission('rbac_permission:delete'),
    canAssignPermissionToRole: hasPermission('rbac_permission:assign_to_role'),
    canRevokePermissionFromRole: hasPermission(
      'rbac_permission:revoke_from_role'
    ),
    canSearchPermissions: hasPermission('rbac_permission:search'),
    canFilterPermissions: hasPermission('rbac_permission:filter_by_resource'),

    // Users
    canViewUsers: hasPermission('rbac_user:view_list'),
    canViewUserDetails: hasPermission('rbac_user:view_details'),
    canAssignRoleToUser: hasPermission('rbac_user:assign_role'),
    canRevokeRoleFromUser: hasPermission('rbac_user:revoke_role'),
    canToggleUserStatus: hasPermission('rbac_user:toggle_status'),
    canDeleteUser: hasPermission('rbac:delete_user'),
    canViewUserPermissions: hasPermission('rbac_user:view_permissions'),
    canSearchUsers: hasPermission('rbac_user:search'),
    canFilterUsersByRole: hasPermission('rbac_user:filter_by_role'),
    canFilterUsersByStatus: hasPermission('rbac_user:filter_by_status'),

    // Templates
    canViewTemplates: hasPermission('rbac_template:view_list'),
    canCreateTemplate: hasPermission('rbac_template:create'),
    canEditTemplate: hasPermission('rbac_template:edit'),
    canDeleteTemplate: hasPermission('rbac_template:delete'),
    canApplyTemplate: hasPermission('rbac_template:apply'),

    // Stats
    canViewStats: hasPermission('rbac_stats:view_overview'),
    canViewRoleDistribution: hasPermission('rbac_stats:view_role_distribution'),
    canViewPermissionUsage: hasPermission('rbac_stats:view_permission_usage'),

    // Actions
    canBulkAssignRoles: hasPermission('rbac_action:bulk_assign_roles'),
    canBulkRevokeRoles: hasPermission('rbac_action:bulk_revoke_roles'),
    canExportData: hasPermission('rbac_action:export_data'),
    canImportData: hasPermission('rbac_action:import_data'),
    canClearCache: hasPermission('rbac_action:clear_cache'),
    canViewCacheStatus: hasPermission('rbac_action:view_cache_status'),

    // Advanced
    canCreateCustomPermission: hasPermission(
      'rbac_advanced:create_custom_permission'
    ),
    canManageSystemRoles: hasPermission('rbac_advanced:manage_system_roles'),
    canViewPermissionDependencies: hasPermission(
      'rbac_advanced:view_permission_dependencies'
    ),
    canManageRoleHierarchy: hasPermission(
      'rbac_advanced:manage_role_hierarchy'
    ),
  };
}

// Tenant Settings permission checks
export function useTenantSettingsPermissions() {
  const { hasPermission } = usePermissions();

  return {
    // Page Access
    canViewSettingsPage: hasPermission('tenant_settings:view_page'),

    // Basic Information
    canEditName: hasPermission('tenant_settings:edit_name'),
    canEditLogo: hasPermission('tenant_settings:edit_logo'),
    canViewBasicInfo: hasPermission('tenant_settings:view_basic_info'),

    // Branding
    canEditPrimaryColor: hasPermission('tenant_settings:edit_primary_color'),
    canEditSecondaryColor: hasPermission(
      'tenant_settings:edit_secondary_color'
    ),
    canEditAccentColor: hasPermission('tenant_settings:edit_accent_color'),
    canEditTypography: hasPermission('tenant_settings:edit_typography'),
    canViewBranding: hasPermission('tenant_settings:view_branding'),

    // Domains
    canEditSubdomain: hasPermission('tenant_settings:edit_subdomain'),
    canEditCustomDomain: hasPermission('tenant_settings:edit_custom_domain'),
    canViewDomains: hasPermission('tenant_settings:view_domains'),
    canCopySubdomainUrl: hasPermission('tenant_settings:copy_subdomain_url'),

    // Status
    canViewStatus: hasPermission('tenant_settings:view_status'),
    canViewSubscription: hasPermission('tenant_settings:view_subscription'),
    canViewTrialInfo: hasPermission('tenant_settings:view_trial_info'),
    canViewTenantId: hasPermission('tenant_settings:view_tenant_id'),

    // Save Actions
    canSaveBasic: hasPermission('tenant_settings:save_basic'),
    canSaveBranding: hasPermission('tenant_settings:save_branding'),
    canSaveDomains: hasPermission('tenant_settings:save_domains'),

    // Advanced
    canExportSettings: hasPermission('tenant_settings:export_settings'),
    canImportSettings: hasPermission('tenant_settings:import_settings'),
    canResetToDefaults: hasPermission('tenant_settings:reset_to_defaults'),
  };
}

// Tenant Management permission checks
export function useTenantManagementPermissions() {
  const { hasPermission } = usePermissions();

  return {
    // Dashboard & Overview
    canViewTenantDashboard: hasPermission('tenant_management:view_dashboard'),
    canViewAllTenants: hasPermission('tenant_management:view_all_tenants'),
    canViewTenantDetails: hasPermission(
      'tenant_management:view_tenant_details'
    ),

    // Core CRUD
    canCreateTenant: hasPermission('tenant_management:create_tenant'),
    canUpdateTenant: hasPermission('tenant_management:update_tenant'),
    canDeleteTenant: hasPermission('tenant_management:delete_tenant'),

    // Status Management
    canSuspendTenant: hasPermission('tenant_management:suspend_tenant'),
    canActivateTenant: hasPermission('tenant_management:activate_tenant'),

    // User Management
    canViewTenantUsers: hasPermission('tenant_management:view_tenant_users'),
    canManageTenantUsers: hasPermission(
      'tenant_management:manage_tenant_users'
    ),

    // Stats & Analytics
    canViewTenantStats: hasPermission('tenant_management:view_tenant_stats'),
    canViewTenantAnalytics: hasPermission(
      'tenant_management:view_tenant_analytics'
    ),
    canGenerateTenantReports: hasPermission(
      'tenant_management:generate_tenant_reports'
    ),

    // Subscription Management
    canViewTenantSubscription: hasPermission(
      'tenant_management:view_tenant_subscription'
    ),
    canChangeTenantPlan: hasPermission('tenant_management:change_tenant_plan'),
    canCancelTenantSubscription: hasPermission(
      'tenant_management:cancel_tenant_subscription'
    ),
    canViewTenantBilling: hasPermission(
      'tenant_management:view_tenant_billing'
    ),

    // Settings & Configuration
    canUpdateTenantSettings: hasPermission(
      'tenant_management:update_tenant_settings'
    ),
    canManageTenantFeatures: hasPermission(
      'tenant_management:manage_tenant_features'
    ),
    canManageTenantLimits: hasPermission(
      'tenant_management:manage_tenant_limits'
    ),

    // Search & Filter
    canSearchTenants: hasPermission('tenant_management:search_tenants'),
    canFilterTenants: hasPermission('tenant_management:filter_tenants'),

    // Export
    canExportTenantList: hasPermission('tenant_management:export_tenant_list'),

    // Organizations
    canViewTenantOrganizations: hasPermission(
      'tenant_management:view_tenant_organizations'
    ),
    canManageTenantOrganizations: hasPermission(
      'tenant_management:manage_tenant_organizations'
    ),

    // Advanced
    canImpersonateTenant: hasPermission('tenant_management:impersonate_tenant'),
    canViewTenantAuditLogs: hasPermission(
      'tenant_management:view_tenant_audit_logs'
    ),
    canManageTenantAPIKeys: hasPermission(
      'tenant_management:manage_tenant_api_keys'
    ),
    canConfigureTenantDomain: hasPermission(
      'tenant_management:configure_tenant_domain'
    ),
  };
}
