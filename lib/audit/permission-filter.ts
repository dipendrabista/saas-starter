/**
 * Audit Permission Filter
 * 
 * Determines which audit log categories and events a user can view
 * based on their role and permissions.
 */

import { ROLE, ROLE_PERMISSIONS } from '@/lib/constants/roles';

// Audit categories mapped to required permissions
export const AUDIT_CATEGORY_PERMISSIONS: Record<string, string[]> = {
  // Authentication events - All roles with audit:read can see their own
  'Authentication': ['audit:read'],
  
  // Authorization events - Only admins and managers
  'Authorization': ['user:read', 'audit:read'],
  
  // Data Access - All roles can see their own data access
  'Data Access': ['audit:read'],
  
  // Data Modification - Requires appropriate resource permissions
  'Data Modification': ['audit:read'],
  
  // System Events - Only admins
  'System': ['settings:read', 'audit:read'],
  
  // User Management - User read permission required
  'User Management': ['user:read', 'audit:read'],
  
  // Role Management - Role read permission required
  'Role Management': ['role:read', 'audit:read'],
  
  // RBAC Events - Role read permission required
  'RBAC': ['role:read', 'audit:read'],
  
  // Organization Management - Organization read permission required
  'Organization Management': ['organization:read', 'audit:read'],
  
  // Project Management - Project read permission required
  'Project Management': ['project:read', 'audit:read'],
  
  // Billing - Billing read permission required
  'Billing': ['billing:read', 'audit:read'],
  
  // Analytics - Analytics read permission required
  'Analytics': ['analytics:read', 'audit:read'],
  
  // Settings - Settings read permission required
  'Settings': ['settings:read', 'audit:read'],
  
  // Security - Admin only
  'Security': ['settings:read', 'audit:read'],
  
  // API - All roles can see their own API usage
  'API': ['audit:read'],
  
  // Integration - Admin and managers
  'Integration': ['settings:read', 'audit:read'],
};

// Sensitive actions that require specific permissions
export const SENSITIVE_ACTION_PERMISSIONS: Record<string, string[]> = {
  // User-related
  'user.created': ['user:read'],
  'user.updated': ['user:read'],
  'user.deleted': ['user:delete'],
  'user.role_changed': ['role:update'],
  'user.suspended': ['user:update'],
  'user.activated': ['user:update'],
  
  // Role-related
  'role.created': ['role:read'],
  'role.updated': ['role:read'],
  'role.deleted': ['role:read'],
  'role.permissions_updated': ['role:update'],
  
  // Organization-related
  'organization.created': ['organization:read'],
  'organization.updated': ['organization:read'],
  'organization.deleted': ['organization:read'],
  
  // Project-related
  'project.created': ['project:read'],
  'project.updated': ['project:read'],
  'project.deleted': ['project:read'],
  
  // Billing-related
  'billing.payment_successful': ['billing:read'],
  'billing.payment_failed': ['billing:read'],
  'subscription.created': ['billing:read'],
  'subscription.updated': ['billing:read'],
  'subscription.cancelled': ['billing:read'],
  
  // Settings-related
  'settings.updated': ['settings:read'],
  'system.config_updated': ['settings:read'],
  
  // Security-related
  'auth.password_reset': ['user:read'], // Users can see their own
  'auth.mfa_enabled': ['user:read'], // Users can see their own
  'auth.mfa_disabled': ['user:read'], // Users can see their own
};

/**
 * Check if a user has permission to view a specific permission
 */
export function hasPermission(
  userPermissions: string[],
  requiredPermissions: string[]
): boolean {
  // Super admin has all permissions
  if (userPermissions.includes('*:*')) {
    return true;
  }

  // Check if user has at least one of the required permissions
  return requiredPermissions.some((required) =>
    userPermissions.some((userPerm) => {
      // Exact match
      if (userPerm === required) return true;

      // Wildcard match (e.g., "user:*" matches "user:read")
      if (userPerm.endsWith(':*')) {
        const prefix = userPerm.slice(0, -1); // Remove '*'
        return required.startsWith(prefix);
      }

      return false;
    })
  );
}

/**
 * Get user's permissions based on their role
 */
export function getUserPermissions(role: string): string[] {
  const normalizedRole = role.toUpperCase() as ROLE;
  return ROLE_PERMISSIONS[normalizedRole] || [];
}

/**
 * Check if user can view a specific audit category
 */
export function canViewCategory(
  userRole: string,
  category: string
): boolean {
  const userPermissions = getUserPermissions(userRole);
  const requiredPermissions = AUDIT_CATEGORY_PERMISSIONS[category];

  if (!requiredPermissions) {
    // If category not defined, allow audit:read permission holders
    return hasPermission(userPermissions, ['audit:read']);
  }

  return hasPermission(userPermissions, requiredPermissions);
}

/**
 * Check if user can view a specific audit action
 */
export function canViewAction(
  userRole: string,
  action: string,
  actorId: string,
  currentUserId: string
): boolean {
  const userPermissions = getUserPermissions(userRole);
  const requiredPermissions = SENSITIVE_ACTION_PERMISSIONS[action];

  // Users can always see their own actions
  if (actorId === currentUserId) {
    return true;
  }

  // If action not defined as sensitive, allow audit:read permission holders
  if (!requiredPermissions) {
    return hasPermission(userPermissions, ['audit:read']);
  }

  return hasPermission(userPermissions, requiredPermissions);
}

/**
 * Get allowed categories for a user
 */
export function getAllowedCategories(userRole: string): string[] {
  return Object.keys(AUDIT_CATEGORY_PERMISSIONS).filter((category) =>
    canViewCategory(userRole, category)
  );
}

/**
 * Check if user can view audit log based on severity
 */
export function canViewSeverity(
  userRole: string,
  severity: string
): boolean {
  const userPermissions = getUserPermissions(userRole);

  // Only admins can see critical system events
  if (severity === 'CRITICAL') {
    return hasPermission(userPermissions, ['settings:read', 'audit:read']);
  }

  // All users with audit:read can see other severities
  return hasPermission(userPermissions, ['audit:read']);
}

/**
 * Filter audit logs based on user permissions
 */
export interface AuditLogFilterResult {
  canView: boolean;
  reason?: string;
}

export function canViewAuditLog(
  userRole: string,
  userId: string,
  log: {
    category: string;
    action: string;
    actorId: string;
    severity: string;
  }
): AuditLogFilterResult {
  // Check category permission
  if (!canViewCategory(userRole, log.category)) {
    return {
      canView: false,
      reason: `No permission to view ${log.category} category`,
    };
  }

  // Check action permission
  if (!canViewAction(userRole, log.action, log.actorId, userId)) {
    return {
      canView: false,
      reason: `No permission to view action ${log.action}`,
    };
  }

  // Check severity permission
  if (!canViewSeverity(userRole, log.severity)) {
    return {
      canView: false,
      reason: `No permission to view ${log.severity} severity events`,
    };
  }

  return { canView: true };
}

/**
 * Get readable permissions summary for a role
 */
export function getPermissionsSummary(role: string): {
  categories: string[];
  permissions: string[];
} {
  const permissions = getUserPermissions(role);
  const categories = getAllowedCategories(role);

  return {
    categories,
    permissions,
  };
}

