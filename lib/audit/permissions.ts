/**
 * Audit System Permission Checker
 *
 * Dynamically checks if a user has permission to access audit features
 */

import { prisma } from '../db';
import { logger } from '@/lib/logger';

export interface AuditPermissions {
  canViewAuditLogs: boolean;
  canViewAllTenants: boolean;
  canSearchAudit: boolean;
  canFilterAudit: boolean;
  canExportCSV: boolean;
  canExportJSON: boolean;
  canExportExcel: boolean;
  canViewAnalytics: boolean;
  canViewPlatformAnalytics: boolean;
  canCompareTenants: boolean;
  canViewStats: boolean;
  canViewSensitiveData: boolean;
  canViewCriticalEvents: boolean;
  canFilterByUser: boolean;
  canViewOwnLogsOnly: boolean;
  canViewDetails: boolean;
  canViewMetadata: boolean;
  canViewChanges: boolean;
}

/**
 * Check if user has a specific audit permission
 */
export async function hasAuditPermission(
  userId: string,
  resource: string,
  action: string
): Promise<boolean> {
  try {
    // Get user with their roles
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) return false;

    // Super Admin has all permissions
    if (user.role === 'super_admin') return true;

    // Check role-based permissions
    for (const userRole of user.userRoles) {
      const role = userRole.role;

      for (const rolePerm of role.rolePermissions) {
        const perm = rolePerm.permission;

        // Exact match
        if (perm.resource === resource && perm.action === action) {
          return true;
        }

        // Wildcard match (e.g., audit:*)
        if (perm.resource === resource && perm.action === '*') {
          return true;
        }

        // Super wildcard (e.g., *:*)
        if (perm.resource === '*' && perm.action === '*') {
          return true;
        }
      }
    }

    return false;
  } catch (error) {
    logger.error('Error checking audit permission:', error as Error);
    return false;
  }
}

/**
 * Get all audit permissions for a user
 */
export async function getAuditPermissions(
  userId: string
): Promise<AuditPermissions> {
  try {
    const [
      canViewAuditLogs,
      canViewAllTenants,
      canSearchAudit,
      canFilterAudit,
      canExportCSV,
      canExportJSON,
      canExportExcel,
      canViewAnalytics,
      canViewPlatformAnalytics,
      canCompareTenants,
      canViewStats,
      canViewSensitiveData,
      canViewCriticalEvents,
      canFilterByUser,
      canViewOwnLogsOnly,
      canViewDetails,
      canViewMetadata,
      canViewChanges,
    ] = await Promise.all([
      hasAuditPermission(userId, 'audit', 'read'),
      hasAuditPermission(userId, 'audit', 'read_all'),
      hasAuditPermission(userId, 'audit', 'search'),
      hasAuditPermission(userId, 'audit', 'filter'),
      hasAuditPermission(userId, 'audit', 'export_csv'),
      hasAuditPermission(userId, 'audit', 'export_json'),
      hasAuditPermission(userId, 'audit', 'export_excel'),
      hasAuditPermission(userId, 'audit_analytics', 'read'),
      hasAuditPermission(userId, 'audit_analytics', 'read_all'),
      hasAuditPermission(userId, 'audit_analytics', 'compare_tenants'),
      hasAuditPermission(userId, 'audit_stats', 'read'),
      hasAuditPermission(userId, 'audit', 'read_sensitive'),
      hasAuditPermission(userId, 'audit', 'read_critical'),
      hasAuditPermission(userId, 'audit', 'filter_by_user'),
      hasAuditPermission(userId, 'audit', 'read_own'),
      hasAuditPermission(userId, 'audit', 'read_details'),
      hasAuditPermission(userId, 'audit', 'read_metadata'),
      hasAuditPermission(userId, 'audit', 'read_changes'),
    ]);

    return {
      canViewAuditLogs,
      canViewAllTenants,
      canSearchAudit,
      canFilterAudit,
      canExportCSV,
      canExportJSON,
      canExportExcel,
      canViewAnalytics,
      canViewPlatformAnalytics,
      canCompareTenants,
      canViewStats,
      canViewSensitiveData,
      canViewCriticalEvents,
      canFilterByUser,
      canViewOwnLogsOnly,
      canViewDetails,
      canViewMetadata,
      canViewChanges,
    };
  } catch (error) {
    logger.error('Error getting audit permissions:', error as Error);

    // Return minimal permissions on error
    return {
      canViewAuditLogs: false,
      canViewAllTenants: false,
      canSearchAudit: false,
      canFilterAudit: false,
      canExportCSV: false,
      canExportJSON: false,
      canExportExcel: false,
      canViewAnalytics: false,
      canViewPlatformAnalytics: false,
      canCompareTenants: false,
      canViewStats: false,
      canViewSensitiveData: false,
      canViewCriticalEvents: false,
      canFilterByUser: false,
      canViewOwnLogsOnly: false,
      canViewDetails: false,
      canViewMetadata: false,
      canViewChanges: false,
    };
  }
}

/**
 * Simple role-based fallback (for quick checks without DB query)
 */
export function getAuditPermissionsByRole(role: string): AuditPermissions {
  const roleUpper = role.toUpperCase();

  // Super Admin
  if (roleUpper === 'super_admin') {
    return {
      canViewAuditLogs: true,
      canViewAllTenants: true,
      canSearchAudit: true,
      canFilterAudit: true,
      canExportCSV: true,
      canExportJSON: true,
      canExportExcel: true,
      canViewAnalytics: true,
      canViewPlatformAnalytics: true,
      canCompareTenants: true,
      canViewStats: true,
      canViewSensitiveData: true,
      canViewCriticalEvents: true,
      canFilterByUser: true,
      canViewOwnLogsOnly: false,
      canViewDetails: true,
      canViewMetadata: true,
      canViewChanges: true,
    };
  }

  // Tenant Admin
  if (roleUpper === 'tenant_admin' || roleUpper === 'tenant_admin') {
    return {
      canViewAuditLogs: true,
      canViewAllTenants: false,
      canSearchAudit: true,
      canFilterAudit: true,
      canExportCSV: true,
      canExportJSON: true,
      canExportExcel: true,
      canViewAnalytics: true,
      canViewPlatformAnalytics: false,
      canCompareTenants: false,
      canViewStats: true,
      canViewSensitiveData: true,
      canViewCriticalEvents: true,
      canFilterByUser: true,
      canViewOwnLogsOnly: false,
      canViewDetails: true,
      canViewMetadata: true,
      canViewChanges: true,
    };
  }

  // Organization Manager
  if (roleUpper === 'organization_manager' || roleUpper === 'organization_manager') {
    return {
      canViewAuditLogs: true,
      canViewAllTenants: false,
      canSearchAudit: true,
      canFilterAudit: true,
      canExportCSV: true,
      canExportJSON: false,
      canExportExcel: false,
      canViewAnalytics: true,
      canViewPlatformAnalytics: false,
      canCompareTenants: false,
      canViewStats: true,
      canViewSensitiveData: false,
      canViewCriticalEvents: false,
      canFilterByUser: true,
      canViewOwnLogsOnly: false,
      canViewDetails: true,
      canViewMetadata: false,
      canViewChanges: false,
    };
  }

  // Member / Viewer / Guest
  return {
    canViewAuditLogs: false,
    canViewAllTenants: false,
    canSearchAudit: false,
    canFilterAudit: false,
    canExportCSV: false,
    canExportJSON: false,
    canExportExcel: false,
    canViewAnalytics: false,
    canViewPlatformAnalytics: false,
    canCompareTenants: false,
    canViewStats: false,
    canViewSensitiveData: false,
    canViewCriticalEvents: false,
    canFilterByUser: false,
    canViewOwnLogsOnly: true,
    canViewDetails: false,
    canViewMetadata: false,
    canViewChanges: false,
  };
}
