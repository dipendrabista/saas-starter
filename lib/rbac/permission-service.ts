/**
 * Permission Service - Database-Driven
 * 
 * Fetches user permissions from database instead of hardcoded constants
 */

import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

// Cache for performance (1 minute TTL)
const permissionCache = new Map<string, { permissions: string[]; timestamp: number }>();
const CACHE_TTL = 60 * 1000; // 1 minute

interface UserPermissions {
  permissions: string[];
  role: string;
  isSuper: boolean;
}

/**
 * Get all permissions for a user from database
 * Includes:
 * 1. Role-based permissions (from RolePermission)
 * 2. Direct user permissions (from UserPermission)
 * 3. Super admin wildcard
 */
export async function getUserPermissions(userId: string): Promise<UserPermissions> {
  // Check cache first
  const cacheKey = `user:${userId}`;
  const cached = permissionCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });
    return {
      permissions: cached.permissions,
      role: user?.role || 'member',
      isSuper: user?.role === 'super_admin',
    };
  }

  try {
    // Get user with their role
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        tenantId: true,
        organizationId: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Super admin has all permissions
    if (user.role === 'super_admin') {
      const permissions = ['*:*'];
      permissionCache.set(cacheKey, { permissions, timestamp: Date.now() });
      return {
        permissions,
        role: user.role,
        isSuper: true,
      };
    }

    // Get permissions from database
    const allPermissions = new Set<string>();

    // 1. Get role-based permissions
    const rolePermissions = await prisma.rolePermission.findMany({
      where: {
        role: {
          OR: [
            { slug: user.role.toLowerCase() },
            { name: user.role === 'super_admin' ? 'Super Admin' : 
                    user.role === 'tenant_admin' ? 'Tenant Administrator' :
                    user.role === 'organization_manager' ? 'Organization Manager' :
                    user.role === 'member' ? 'Member' :
                    user.role === 'viewer' ? 'Viewer' :
                    user.role === 'guest' ? 'Guest' : user.role
            }
          ],
          isActive: true,
          OR: [
            { tenantId: user.tenantId }, // Tenant-specific role
            { tenantId: null }, // System role
          ],
        },
      },
      include: {
        permission: {
          select: {
            resource: true,
            action: true,
            isActive: true,
          },
        },
      },
    });

    rolePermissions.forEach((rp) => {
      if (rp.permission.isActive) {
        allPermissions.add(`${rp.permission.resource}:${rp.permission.action}`);
      }
    });

    // 2. Get direct user permissions
    const userPermissions = await prisma.userPermission.findMany({
      where: {
        userId: user.id,
        permission: {
          isActive: true,
        },
      },
      include: {
        permission: {
          select: {
            resource: true,
            action: true,
          },
        },
      },
    });

    userPermissions.forEach((up) => {
      allPermissions.add(`${up.permission.resource}:${up.permission.action}`);
    });

    const permissions = Array.from(allPermissions);

    // Cache the result
    permissionCache.set(cacheKey, { permissions, timestamp: Date.now() });

    return {
      permissions,
      role: user.role,
      isSuper: false,
    };
  } catch (error) {
    logger.error('Error fetching user permissions:', error as Error);
    // Fallback to empty permissions
    return {
      permissions: [],
      role: 'member',
      isSuper: false,
    };
  }
}

/**
 * Check if user has a specific permission
 */
export async function userHasPermission(
  userId: string,
  permission: string
): Promise<boolean> {
  const userPerms = await getUserPermissions(userId);

  // Super admin has all permissions
  if (userPerms.isSuper || userPerms.permissions.includes('*:*')) {
    return true;
  }

  // Check exact match
  if (userPerms.permissions.includes(permission)) {
    return true;
  }

  // Check wildcard match (e.g., "user:*" matches "user:read")
  const [resource, action] = permission.split(':');
  if (userPerms.permissions.includes(`${resource}:*`)) {
    return true;
  }

  return false;
}

/**
 * Check if user has all of the specified permissions
 */
export async function userHasAllPermissions(
  userId: string,
  permissions: string[]
): Promise<boolean> {
  const userPerms = await getUserPermissions(userId);

  if (userPerms.isSuper || userPerms.permissions.includes('*:*')) {
    return true;
  }

  return permissions.every((perm) => {
    if (userPerms.permissions.includes(perm)) return true;
    const [resource, action] = perm.split(':');
    return userPerms.permissions.includes(`${resource}:*`);
  });
}

/**
 * Check if user has any of the specified permissions
 */
export async function userHasAnyPermission(
  userId: string,
  permissions: string[]
): Promise<boolean> {
  const userPerms = await getUserPermissions(userId);

  if (userPerms.isSuper || userPerms.permissions.includes('*:*')) {
    return true;
  }

  return permissions.some((perm) => {
    if (userPerms.permissions.includes(perm)) return true;
    const [resource, action] = perm.split(':');
    return userPerms.permissions.includes(`${resource}:*`);
  });
}

/**
 * Get all permissions for a role from database
 */
export async function getRolePermissions(
  roleSlug: string,
  tenantId?: string | null
): Promise<string[]> {
  try {
    // Check cache
    const cacheKey = `role:${roleSlug}:${tenantId || 'system'}`;
    const cached = permissionCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.permissions;
    }

    // Super admin check
    if (roleSlug.toUpperCase() === 'super_admin') {
      const permissions = ['*:*'];
      permissionCache.set(cacheKey, { permissions, timestamp: Date.now() });
      return permissions;
    }

    // Get role from database
    const role = await prisma.role.findFirst({
      where: {
        slug: roleSlug.toLowerCase(),
        isActive: true,
        OR: [
          { tenantId: tenantId }, // Tenant-specific role
          { tenantId: null }, // System role
        ],
      },
    });

    if (!role) {
      logger.warn(`Role not found: ${roleSlug}`);
      return [];
    }

    // Get permissions for this role
    const rolePermissions = await prisma.rolePermission.findMany({
      where: {
        roleId: role.id,
        permission: {
          isActive: true,
        },
      },
      include: {
        permission: {
          select: {
            resource: true,
            action: true,
          },
        },
      },
    });

    const permissions = rolePermissions.map(
      (rp) => `${rp.permission.resource}:${rp.permission.action}`
    );

    // Cache the result
    permissionCache.set(cacheKey, { permissions, timestamp: Date.now() });

    return permissions;
  } catch (error) {
    logger.error('Error fetching role permissions:', error as Error);
    return [];
  }
}

/**
 * Clear permission cache for a user or role
 */
export function clearPermissionCache(key?: string) {
  if (key) {
    permissionCache.delete(key);
  } else {
    permissionCache.clear();
  }
}

/**
 * Clear all permission caches
 */
export function clearAllPermissionCaches() {
  permissionCache.clear();
}

