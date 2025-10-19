/**
 * PermissionGate Component
 *
 * Conditional rendering based on user permissions
 * Wraps content and only renders if user has required permissions
 */

'use client';

import React from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { AlertTriangle, Lock } from 'lucide-react';

interface PermissionGateProps {
  children: React.ReactNode;
  permission?: string | string[];
  permissions?: string[];
  requireAll?: boolean; // true = must have all, false = must have any
  fallback?: React.ReactNode;
  showFallback?: boolean; // Show fallback UI or just hide
  fallbackType?: 'hidden' | 'message' | 'custom';
}

export function PermissionGate({
  children,
  permission,
  permissions,
  requireAll = false,
  fallback,
  showFallback = false,
  fallbackType = 'hidden',
}: PermissionGateProps) {
  const { hasPermission, hasAllPermissions, hasAnyPermission } =
    usePermissions();

  // Determine if user has required permissions
  let hasAccess = false;

  if (permission) {
    hasAccess = hasPermission(permission);
  } else if (permissions && permissions.length > 0) {
    hasAccess = requireAll
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
  } else {
    // No permissions specified, allow access
    hasAccess = true;
  }

  // If user has access, render children
  if (hasAccess) {
    return <>{children}</>;
  }

  // User doesn't have access
  if (!showFallback) {
    return null; // Hide completely
  }

  // Show fallback
  if (fallback) {
    return <>{fallback}</>;
  }

  // Default fallback based on type
  if (fallbackType === 'message') {
    return (
      <div className="p-6 rounded-lg border border-dashed bg-muted/30">
        <div className="flex flex-col items-center justify-center text-center space-y-3">
          <Lock className="h-10 w-10 text-muted-foreground opacity-50" />
          <div>
            <h3 className="font-semibold text-muted-foreground">
              Access Restricted
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              You don't have permission to access this feature.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

// Specialized components for common use cases

export function RBACGate({
  children,
  action,
  showFallback = false,
  fallback,
}: {
  children: React.ReactNode;
  action:
    | 'view_dashboard'
    | 'view_roles'
    | 'create_role'
    | 'edit_role'
    | 'delete_role'
    | 'view_permissions'
    | 'create_permission'
    | 'edit_permission'
    | 'delete_permission'
    | 'assign_role'
    | 'revoke_role'
    | 'view_users'
    | 'manage_users'
    | 'view_templates'
    | 'create_template'
    | 'edit_template'
    | 'delete_template'
    | 'clone_role'
    | 'export_data';
  showFallback?: boolean;
  fallback?: React.ReactNode;
}) {
  return (
    <PermissionGate
      permission={`rbac:${action}`}
      showFallback={showFallback}
      fallback={fallback}
    >
      {children}
    </PermissionGate>
  );
}

export function AuditGate({
  children,
  action,
  showFallback = false,
  fallback,
}: {
  children: React.ReactNode;
  action: 'read' | 'export' | 'view_reports' | 'view_analytics';
  showFallback?: boolean;
  fallback?: React.ReactNode;
}) {
  return (
    <PermissionGate
      permission={`audit:${action}`}
      showFallback={showFallback}
      fallback={fallback}
    >
      {children}
    </PermissionGate>
  );
}

export function UserManagementGate({
  children,
  action,
  showFallback = false,
  fallback,
}: {
  children: React.ReactNode;
  action:
    | 'create'
    | 'read'
    | 'update'
    | 'delete'
    | 'invite'
    | 'suspend'
    | 'activate';
  showFallback?: boolean;
  fallback?: React.ReactNode;
}) {
  return (
    <PermissionGate
      permission={`user:${action}`}
      showFallback={showFallback}
      fallback={fallback}
    >
      {children}
    </PermissionGate>
  );
}

export function OrganizationGate({
  children,
  action,
  showFallback = false,
  fallback,
}: {
  children: React.ReactNode;
  action:
    | 'create'
    | 'read'
    | 'update'
    | 'delete'
    | 'view_page'
    | 'view_list'
    | 'view_details'
    | 'view_own'
    | 'view_members'
    | 'invite_members'
    | 'remove_members'
    | 'update_member_roles'
    | 'view_member_activity'
    | 'update_settings'
    | 'manage_integrations'
    | 'configure_features'
    | 'update_branding'
    | 'view_projects'
    | 'create_projects'
    | 'manage_projects'
    | 'delete_projects'
    | 'view_teams'
    | 'create_teams'
    | 'manage_teams'
    | 'delete_teams'
    | 'view_roles'
    | 'create_roles'
    | 'manage_roles'
    | 'assign_permissions'
    | 'view_analytics'
    | 'view_reports'
    | 'export_data'
    | 'view_audit_logs'
    | 'switch'
    | 'leave'
    | 'view_invitations'
    | 'send_invitations'
    | 'revoke_invitations'
    | 'resend_invitations'
    | 'view_billing'
    | 'manage_billing'
    | 'view_api_keys'
    | 'manage_api_keys'
    | 'view_webhooks'
    | 'manage_webhooks'
    | 'archive'
    | 'unarchive'
    | 'view_archived';
  showFallback?: boolean;
  fallback?: React.ReactNode;
}) {
  return (
    <PermissionGate
      permission={`organization:${action}`}
      showFallback={showFallback}
      fallback={fallback}
    >
      {children}
    </PermissionGate>
  );
}

export function BillingGate({
  children,
  action,
  showFallback = false,
  fallback,
}: {
  children: React.ReactNode;
  action: 'read' | 'update';
  showFallback?: boolean;
  fallback?: React.ReactNode;
}) {
  return (
    <PermissionGate
      permission={`billing:${action}`}
      showFallback={showFallback}
      fallback={fallback}
    >
      {children}
    </PermissionGate>
  );
}

export function TenantManagementGate({
  children,
  action,
  showFallback = false,
  fallback,
}: {
  children: React.ReactNode;
  action:
    | 'view_dashboard'
    | 'view_all_tenants'
    | 'view_tenant_details'
    | 'create_tenant'
    | 'update_tenant'
    | 'delete_tenant'
    | 'suspend_tenant'
    | 'activate_tenant'
    | 'view_tenant_users'
    | 'manage_tenant_users'
    | 'view_tenant_stats'
    | 'view_tenant_subscription'
    | 'change_tenant_plan'
    | 'cancel_tenant_subscription'
    | 'view_tenant_billing'
    | 'update_tenant_settings'
    | 'manage_tenant_features'
    | 'manage_tenant_limits'
    | 'search_tenants'
    | 'filter_tenants'
    | 'export_tenant_list'
    | 'view_tenant_analytics'
    | 'generate_tenant_reports'
    | 'view_tenant_organizations'
    | 'manage_tenant_organizations'
    | 'impersonate_tenant'
    | 'view_tenant_audit_logs'
    | 'manage_tenant_api_keys'
    | 'configure_tenant_domain';
  showFallback?: boolean;
  fallback?: React.ReactNode;
}) {
  return (
    <PermissionGate
      permission={`tenant_management:${action}`}
      showFallback={showFallback}
      fallback={fallback}
    >
      {children}
    </PermissionGate>
  );
}

// Button wrapper with permission check
export function PermissionButton({
  children,
  permission,
  permissions,
  requireAll = false,
  disabled = false,
  tooltip = "You don't have permission to perform this action",
  ...buttonProps
}: {
  children: React.ReactNode;
  permission?: string | string[];
  permissions?: string[];
  requireAll?: boolean;
  disabled?: boolean;
  tooltip?: string;
  [key: string]: unknown;
}) {
  const { hasPermission, hasAllPermissions, hasAnyPermission } =
    usePermissions();

  let hasAccess = false;

  if (permission) {
    hasAccess = hasPermission(permission);
  } else if (permissions && permissions.length > 0) {
    hasAccess = requireAll
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
  } else {
    hasAccess = true;
  }

  if (!hasAccess) {
    return (
      <button
        {...buttonProps}
        disabled={true}
        title={tooltip}
        className={`${buttonProps.className || ''} opacity-50 cursor-not-allowed`}
      >
        {children}
      </button>
    );
  }

  return (
    <button {...buttonProps} disabled={disabled}>
      {children}
    </button>
  );
}
