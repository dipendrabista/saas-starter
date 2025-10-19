/**
 * RBAC Permission Checker Service
 * 
 * Core service for checking user permissions dynamically from database
 */

import { PrismaClient } from '@prisma/client';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// ===== TYPES =====

export interface PermissionContext {
  userId: string;
  tenantId?: string;
  organizationId?: string;
  projectId?: string;
  resource?: string;
  action?: string;
}

export interface CheckPermissionOptions {
  resource: string;
  action: string;
  context?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
  };
  checkHierarchy?: boolean; // Check parent roles
  checkExpiration?: boolean; // Check if permissions expired
}

export interface PermissionResult {
  allowed: boolean;
  reason?: string;
  source?: 'direct' | 'role' | 'system' | 'super_admin' | 'denied';
  roleNames?: string[];
  permissionNames?: string[];
}

// ===== CORE PERMISSION CHECKER =====

export class PermissionChecker {
  
  /**
   * Check if user has permission to perform action on resource
   */
  static async checkPermission(
    userId: string,
    resource: string,
    action: string,
    options?: {
      tenantId?: string;
      organizationId?: string;
      projectId?: string;
      resourceId?: string; // For ACL checks
    }
  ): Promise<PermissionResult> {
    try {
      // 1. Check if user is SUPER_ADMIN (bypass all checks)
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true, isActive: true },
      });

      if (!user || !user.isActive) {
        return {
          allowed: false,
          reason: 'User not found or inactive',
          source: 'system',
        };
      }

      if (user.role === 'super_admin') {
        return {
          allowed: true,
          reason: 'Super admin has all permissions',
          source: 'super_admin',
        };
      }

      // 2. Check ACL (resource-level permissions) first
      if (options?.resourceId) {
        const aclCheck = await this.checkAcl(
          userId,
          resource,
          options.resourceId,
          action,
          options.tenantId
        );
        
        if (aclCheck !== null) {
          return {
            allowed: aclCheck,
            reason: aclCheck
              ? 'Allowed by ACL'
              : 'Denied by ACL',
            source: aclCheck ? 'direct' : 'denied',
          };
        }
      }

      // 3. Check direct user permissions (can be grants or denies)
      const directPermission = await this.checkDirectPermission(
        userId,
        resource,
        action,
        options
      );

      if (directPermission !== null) {
        return {
          allowed: directPermission.allowed,
          reason: directPermission.reason,
          source: 'direct',
          permissionNames: directPermission.permissionNames,
        };
      }

      // 4. Check role-based permissions
      const rolePermission = await this.checkRolePermissions(
        userId,
        resource,
        action,
        options
      );

      if (rolePermission !== null) {
        return {
          allowed: rolePermission.allowed,
          reason: rolePermission.reason,
          source: 'role',
          roleNames: rolePermission.roleNames,
          permissionNames: rolePermission.permissionNames,
        };
      }

      // 5. Default deny
      return {
        allowed: false,
        reason: 'No matching permission found',
        source: 'system',
      };
    } catch (error) {
      logger.error('Error checking permission:', error as Error);
      return {
        allowed: false,
        reason: 'Error checking permission',
        source: 'system',
      };
    }
  }

  /**
   * Check ACL (Access Control List) for specific resource
   */
  private static async checkAcl(
    userId: string,
    resourceType: string,
    resourceId: string,
    action: string,
    tenantId?: string
  ): Promise<boolean | null> {
    const acl = await prisma.acl.findUnique({
      where: {
        userId_resourceType_resourceId_action: {
          userId,
          resourceType,
          resourceId,
          action,
        },
      },
      select: {
        isAllowed: true,
        expiresAt: true,
      },
    });

    if (!acl) return null;

    // Check expiration
    if (acl.expiresAt && acl.expiresAt < new Date()) {
      return null;
    }

    return acl.isAllowed;
  }

  /**
   * Check direct user permissions (UserPermission table)
   */
  private static async checkDirectPermission(
    userId: string,
    resource: string,
    action: string,
    options?: {
      tenantId?: string;
      organizationId?: string;
      projectId?: string;
    }
  ): Promise<{
    allowed: boolean;
    reason: string;
    permissionNames: string[];
  } | null> {
    const now = new Date();

    // Build context filter
    const contextFilters = [];
    
    if (options?.tenantId) {
      contextFilters.push({
        contextType: 'tenant',
        contextId: options.tenantId,
      });
    }

    if (options?.organizationId) {
      contextFilters.push({
        contextType: 'organization',
        contextId: options.organizationId,
      });
    }

    if (options?.projectId) {
      contextFilters.push({
        contextType: 'project',
        contextId: options.projectId,
      });
    }

    // Fallback to global context
    if (contextFilters.length === 0) {
      contextFilters.push({
        contextType: 'tenant',
        contextId: null,
      });
    }

    const userPermissions = await prisma.userPermission.findMany({
      where: {
        userId,
        isActive: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: now } },
        ],
        OR: contextFilters,
        permission: {
          resource,
          action,
          isActive: true,
        },
      },
      include: {
        permission: {
          select: {
            name: true,
            displayName: true,
          },
        },
      },
    });

    if (userPermissions.length === 0) return null;

    // Check if any permission is explicitly denied
    const denied = userPermissions.find((up) => up.isDeny);
    if (denied) {
      return {
        allowed: false,
        reason: 'Explicitly denied by direct permission',
        permissionNames: [denied.permission.displayName || denied.permission.name],
      };
    }

    // At least one is allowed
    return {
      allowed: true,
      reason: 'Allowed by direct permission',
      permissionNames: userPermissions.map(
        (up) => up.permission.displayName || up.permission.name
      ),
    };
  }

  /**
   * Check role-based permissions
   */
  private static async checkRolePermissions(
    userId: string,
    resource: string,
    action: string,
    options?: {
      tenantId?: string;
      organizationId?: string;
      projectId?: string;
    }
  ): Promise<{
    allowed: boolean;
    reason: string;
    roleNames: string[];
    permissionNames: string[];
  } | null> {
    const now = new Date();

    // Build context filter
    const contextFilters = [];
    
    if (options?.tenantId) {
      contextFilters.push({
        contextType: 'tenant',
        contextId: options.tenantId,
      });
    }

    if (options?.organizationId) {
      contextFilters.push({
        contextType: 'organization',
        contextId: options.organizationId,
      });
    }

    if (options?.projectId) {
      contextFilters.push({
        contextType: 'project',
        contextId: options.projectId,
      });
    }

    // Get user roles with permissions
    const userRoles = await prisma.userRole.findMany({
      where: {
        userId,
        isActive: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: now } },
        ],
        OR: contextFilters.length > 0 ? contextFilters : undefined,
        role: {
          isActive: true,
          rolePermissions: {
            some: {
              isActive: true,
              OR: [
                { expiresAt: null },
                { expiresAt: { gt: now } },
              ],
              permission: {
                resource,
                action,
                isActive: true,
              },
            },
          },
        },
      },
      include: {
        role: {
          select: {
            name: true,
            level: true,
            rolePermissions: {
              where: {
                isActive: true,
                OR: [
                  { expiresAt: null },
                  { expiresAt: { gt: now } },
                ],
                permission: {
                  resource,
                  action,
                  isActive: true,
                },
              },
              include: {
                permission: {
                  select: {
                    name: true,
                    displayName: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (userRoles.length === 0) return null;

    const roleNames = userRoles.map((ur) => ur.role.name);
    const permissionNames = Array.from(
      new Set(
        userRoles.flatMap((ur) =>
          ur.role.rolePermissions.map(
            (rp) => rp.permission.displayName || rp.permission.name
          )
        )
      )
    );

    return {
      allowed: true,
      reason: 'Allowed by role permission',
      roleNames,
      permissionNames,
    };
  }

  /**
   * Check multiple permissions at once
   */
  static async checkPermissions(
    userId: string,
    checks: Array<{
      resource: string;
      action: string;
      context?: {
        tenantId?: string;
        organizationId?: string;
        projectId?: string;
      };
    }>
  ): Promise<Record<string, PermissionResult>> {
    const results: Record<string, PermissionResult> = {};

    for (const check of checks) {
      const key = `${check.resource}:${check.action}`;
      results[key] = await this.checkPermission(
        userId,
        check.resource,
        check.action,
        check.context
      );
    }

    return results;
  }

  /**
   * Get all permissions for a user
   */
  static async getUserPermissions(
    userId: string,
    options?: {
      tenantId?: string;
      organizationId?: string;
      projectId?: string;
    }
  ): Promise<{
    permissions: Array<{
      resource: string;
      action: string;
      name: string;
      displayName?: string;
      source: 'direct' | 'role';
      roleName?: string;
    }>;
  }> {
    const now = new Date();
    const permissions: Array<unknown> = [];

    // Build context filter
    const contextFilters = [];
    
    if (options?.tenantId) {
      contextFilters.push({
        contextType: 'tenant',
        contextId: options.tenantId,
      });
    }

    if (options?.organizationId) {
      contextFilters.push({
        contextType: 'organization',
        contextId: options.organizationId,
      });
    }

    if (options?.projectId) {
      contextFilters.push({
        contextType: 'project',
        contextId: options.projectId,
      });
    }

    // Get direct permissions
    const directPermissions = await prisma.userPermission.findMany({
      where: {
        userId,
        isActive: true,
        isDeny: false,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: now } },
        ],
        OR: contextFilters.length > 0 ? contextFilters : undefined,
      },
      include: {
        permission: true,
      },
    });

    permissions.push(
      ...directPermissions.map((up) => ({
        resource: up.permission.resource,
        action: up.permission.action,
        name: up.permission.name,
        displayName: up.permission.displayName,
        source: 'direct' as const,
      }))
    );

    // Get role-based permissions
    const userRoles = await prisma.userRole.findMany({
      where: {
        userId,
        isActive: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: now } },
        ],
        OR: contextFilters.length > 0 ? contextFilters : undefined,
      },
      include: {
        role: {
          include: {
            rolePermissions: {
              where: {
                isActive: true,
                OR: [
                  { expiresAt: null },
                  { expiresAt: { gt: now } },
                ],
              },
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    for (const userRole of userRoles) {
      for (const rolePermission of userRole.role.rolePermissions) {
        permissions.push({
          resource: rolePermission.permission.resource,
          action: rolePermission.permission.action,
          name: rolePermission.permission.name,
          displayName: rolePermission.permission.displayName,
          source: 'role' as const,
          roleName: userRole.role.name,
        });
      }
    }

    return { permissions };
  }

  /**
   * Get user roles in a context
   */
  static async getUserRoles(
    userId: string,
    options?: {
      tenantId?: string;
      organizationId?: string;
      projectId?: string;
    }
  ): Promise<{
    roles: Array<{
      id: string;
      name: string;
      slug: string;
      level: number;
      isSystem: boolean;
      contextType: string;
      contextId: string | null;
    }>;
  }> {
    const now = new Date();

    // Build context filter
    const contextFilters = [];
    
    if (options?.tenantId) {
      contextFilters.push({
        contextType: 'tenant',
        contextId: options.tenantId,
      });
    }

    if (options?.organizationId) {
      contextFilters.push({
        contextType: 'organization',
        contextId: options.organizationId,
      });
    }

    if (options?.projectId) {
      contextFilters.push({
        contextType: 'project',
        contextId: options.projectId,
      });
    }

    const userRoles = await prisma.userRole.findMany({
      where: {
        userId,
        isActive: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: now } },
        ],
        OR: contextFilters.length > 0 ? contextFilters : undefined,
      },
      include: {
        role: {
          select: {
            id: true,
            name: true,
            slug: true,
            level: true,
            isSystem: true,
          },
        },
      },
      orderBy: {
        role: {
          level: 'desc',
        },
      },
    });

    return {
      roles: userRoles.map((ur) => ({
        id: ur.role.id,
        name: ur.role.name,
        slug: ur.role.slug,
        level: ur.role.level,
        isSystem: ur.role.isSystem,
        contextType: ur.contextType,
        contextId: ur.contextId,
      })),
    };
  }
}

// ===== HELPER FUNCTIONS =====

/**
 * Quick check if user has permission
 */
export async function hasPermission(
  userId: string,
  resource: string,
  action: string,
  context?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
    resourceId?: string;
  }
): Promise<boolean> {
  const result = await PermissionChecker.checkPermission(
    userId,
    resource,
    action,
    context
  );
  return result.allowed;
}

/**
 * Check if user has any of the specified permissions
 */
export async function hasAnyPermission(
  userId: string,
  permissions: Array<{ resource: string; action: string }>,
  context?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
  }
): Promise<boolean> {
  for (const perm of permissions) {
    const result = await PermissionChecker.checkPermission(
      userId,
      perm.resource,
      perm.action,
      context
    );
    if (result.allowed) return true;
  }
  return false;
}

/**
 * Check if user has all of the specified permissions
 */
export async function hasAllPermissions(
  userId: string,
  permissions: Array<{ resource: string; action: string }>,
  context?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
  }
): Promise<boolean> {
  for (const perm of permissions) {
    const result = await PermissionChecker.checkPermission(
      userId,
      perm.resource,
      perm.action,
      context
    );
    if (!result.allowed) return false;
  }
  return true;
}

/**
 * Check if user is Super Admin
 */
export async function isSuperAdmin(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, isActive: true },
  });
  
  return user?.isActive && user?.role === 'super_admin';
}

/**
 * Check if user has specific role
 */
export async function hasRole(
  userId: string,
  roleSlug: string,
  context?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
  }
): Promise<boolean> {
  const now = new Date();

  // Build context filter
  const contextFilters = [];
  
  if (context?.tenantId) {
    contextFilters.push({
      contextType: 'tenant',
      contextId: context.tenantId,
    });
  }

  if (context?.organizationId) {
    contextFilters.push({
      contextType: 'organization',
      contextId: context.organizationId,
    });
  }

  if (context?.projectId) {
    contextFilters.push({
      contextType: 'project',
      contextId: context.projectId,
    });
  }

  const userRole = await prisma.userRole.findFirst({
    where: {
      userId,
      isActive: true,
      OR: [
        { expiresAt: null },
        { expiresAt: { gt: now } },
      ],
      OR: contextFilters.length > 0 ? contextFilters : undefined,
      role: {
        slug: roleSlug,
        isActive: true,
      },
    },
  });

  return !!userRole;
}

