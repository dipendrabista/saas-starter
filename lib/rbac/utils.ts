/**
 * RBAC Utility Functions
 * 
 * Helper functions for common RBAC operations
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ===== PERMISSION UTILITIES =====

/**
 * Format permission as resource:action
 */
export function formatPermission(resource: string, action: string): string {
  return `${resource}:${action}`;
}

/**
 * Parse permission string into resource and action
 */
export function parsePermission(permission: string): {
  resource: string;
  action: string;
} | null {
  const parts = permission.split(':');
  if (parts.length !== 2) return null;
  
  return {
    resource: parts[0],
    action: parts[1],
  };
}

/**
 * Check if permission string is valid
 */
export function isValidPermissionFormat(permission: string): boolean {
  return /^[a-z_]+:[a-z_]+$/.test(permission);
}

// ===== ROLE UTILITIES =====

/**
 * Generate role slug from name
 */
export function generateRoleSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/**
 * Check if role level is higher than another
 */
export function isRoleLevelHigher(level1: number, level2: number): boolean {
  return level1 > level2;
}

/**
 * Get highest role level from array of roles
 */
export function getHighestRoleLevel(roles: Array<{ level: number }>): number {
  if (roles.length === 0) return 0;
  return Math.max(...roles.map((r) => r.level));
}

// ===== CONTEXT UTILITIES =====

/**
 * Build context filter for queries
 */
export function buildContextFilter(context?: {
  tenantId?: string;
  organizationId?: string;
  projectId?: string;
}) {
  const filters = [];

  if (context?.tenantId) {
    filters.push({
      contextType: 'tenant',
      contextId: context.tenantId,
    });
  }

  if (context?.organizationId) {
    filters.push({
      contextType: 'organization',
      contextId: context.organizationId,
    });
  }

  if (context?.projectId) {
    filters.push({
      contextType: 'project',
      contextId: context.projectId,
    });
  }

  return filters.length > 0 ? filters : undefined;
}

/**
 * Get context type and ID from object
 */
export function getContextFromObject(obj: {
  tenantId?: string;
  organizationId?: string;
  projectId?: string;
}): { contextType: string; contextId: string } | null {
  if (obj.projectId) {
    return { contextType: 'project', contextId: obj.projectId };
  }
  
  if (obj.organizationId) {
    return { contextType: 'organization', contextId: obj.organizationId };
  }
  
  if (obj.tenantId) {
    return { contextType: 'tenant', contextId: obj.tenantId };
  }
  
  return null;
}

// ===== PERMISSION GROUPING =====

/**
 * Group permissions by resource
 */
export function groupPermissionsByResource(
  permissions: Array<{
    resource: string;
    action: string;
    name: string;
    displayName?: string;
  }>
): Record<string, Array<unknown>> {
  const grouped: Record<string, Array<unknown>> = {};

  for (const permission of permissions) {
    if (!grouped[permission.resource]) {
      grouped[permission.resource] = [];
    }
    grouped[permission.resource].push(permission);
  }

  return grouped;
}

/**
 * Group permissions by category
 */
export function groupPermissionsByCategory(
  permissions: Array<{
    category: string;
    resource: string;
    action: string;
    name: string;
    displayName?: string;
  }>
): Record<string, Array<unknown>> {
  const grouped: Record<string, Array<unknown>> = {};

  for (const permission of permissions) {
    if (!grouped[permission.category]) {
      grouped[permission.category] = [];
    }
    grouped[permission.category].push(permission);
  }

  return grouped;
}

// ===== EXPIRATION UTILITIES =====

/**
 * Check if item is expired
 */
export function isExpired(expiresAt: Date | null): boolean {
  if (!expiresAt) return false;
  return new Date() > expiresAt;
}

/**
 * Calculate expiration date from now
 */
export function calculateExpiration(
  durationValue: number,
  durationType: 'days' | 'hours' | 'minutes'
): Date {
  const now = new Date();
  
  switch (durationType) {
    case 'days':
      return new Date(now.getTime() + durationValue * 24 * 60 * 60 * 1000);
    case 'hours':
      return new Date(now.getTime() + durationValue * 60 * 60 * 1000);
    case 'minutes':
      return new Date(now.getTime() + durationValue * 60 * 1000);
    default:
      return now;
  }
}

/**
 * Format expiration date for display
 */
export function formatExpiration(expiresAt: Date | null): string {
  if (!expiresAt) return 'Never';
  
  const now = new Date();
  const diff = expiresAt.getTime() - now.getTime();
  
  if (diff <= 0) return 'Expired';
  
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  
  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''}`;
  }
  
  if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  }
  
  return 'Less than 1 hour';
}

// ===== PERMISSION COMPARISON =====

/**
 * Compare two permission sets and return differences
 */
export function comparePermissionSets(
  oldPermissions: string[],
  newPermissions: string[]
): {
  added: string[];
  removed: string[];
  unchanged: string[];
} {
  const oldSet = new Set(oldPermissions);
  const newSet = new Set(newPermissions);
  
  const added = newPermissions.filter((p) => !oldSet.has(p));
  const removed = oldPermissions.filter((p) => !newSet.has(p));
  const unchanged = oldPermissions.filter((p) => newSet.has(p));
  
  return { added, removed, unchanged };
}

// ===== VALIDATION =====

/**
 * Validate role slug format
 */
export function isValidRoleSlug(slug: string): boolean {
  return /^[a-z][a-z0-9_]*$/.test(slug);
}

/**
 * Validate permission name format
 */
export function isValidPermissionName(name: string): boolean {
  return /^[a-z_]+:[a-z_]+$/.test(name);
}

/**
 * Validate role level
 */
export function isValidRoleLevel(level: number): boolean {
  return level >= 0 && level <= 100 && Number.isInteger(level);
}

// ===== FORMATTING =====

/**
 * Format resource name for display
 */
export function formatResourceName(resource: string): string {
  return resource
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Format action name for display
 */
export function formatActionName(action: string): string {
  return action.charAt(0).toUpperCase() + action.slice(1);
}

/**
 * Format permission for display
 */
export function formatPermissionDisplay(
  resource: string,
  action: string
): string {
  return `${formatActionName(action)} ${formatResourceName(resource)}`;
}

// ===== BATCH OPERATIONS =====

/**
 * Batch assign permissions to role
 */
export async function batchAssignPermissions(
  roleId: string,
  permissionIds: string[],
  grantedBy: string
): Promise<number> {
  const assignments = permissionIds.map((permissionId) => ({
    roleId,
    permissionId,
    grantedBy,
    isActive: true,
    grantedAt: new Date(),
  }));

  const result = await prisma.rolePermission.createMany({
    data: assignments,
    skipDuplicates: true,
  });

  return result.count;
}

/**
 * Batch revoke permissions from role
 */
export async function batchRevokePermissions(
  roleId: string,
  permissionIds: string[]
): Promise<number> {
  const result = await prisma.rolePermission.updateMany({
    where: {
      roleId,
      permissionId: { in: permissionIds },
    },
    data: {
      isActive: false,
      updatedAt: new Date(),
    },
  });

  return result.count;
}

// ===== PERMISSION DEPENDENCIES =====

/**
 * Get dependencies for a permission
 */
export async function getPermissionDependencies(
  permissionId: string
): Promise<string[]> {
  const dependencies = await prisma.permissionDependency.findMany({
    where: {
      permissionId,
      isRequired: true,
    },
    select: {
      dependsOnId: true,
    },
  });

  return dependencies.map((d) => d.dependsOnId);
}

/**
 * Check if permissions satisfy dependencies
 */
export async function checkPermissionDependencies(
  permissionIds: string[]
): Promise<{
  satisfied: boolean;
  missing: string[];
}> {
  const permissionSet = new Set(permissionIds);
  const missing: string[] = [];

  for (const permissionId of permissionIds) {
    const deps = await getPermissionDependencies(permissionId);
    
    for (const dep of deps) {
      if (!permissionSet.has(dep)) {
        missing.push(dep);
      }
    }
  }

  return {
    satisfied: missing.length === 0,
    missing: Array.from(new Set(missing)),
  };
}

// ===== CACHING HELPERS =====

let permissionCache: Map<string, any> = new Map();
let permissionCacheExpiry: number = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Get cached permission or fetch if expired
 */
export async function getCachedPermission(
  userId: string,
  resource: string,
  action: string
): Promise<boolean | null> {
  const key = `${userId}:${resource}:${action}`;
  const now = Date.now();

  if (now > permissionCacheExpiry) {
    permissionCache.clear();
    permissionCacheExpiry = now + CACHE_TTL;
    return null;
  }

  return permissionCache.get(key) ?? null;
}

/**
 * Set permission in cache
 */
export function setCachedPermission(
  userId: string,
  resource: string,
  action: string,
  allowed: boolean
): void {
  const key = `${userId}:${resource}:${action}`;
  permissionCache.set(key, allowed);
}

/**
 * Clear permission cache for user
 */
export function clearPermissionCache(userId?: string): void {
  if (userId) {
    // Clear only for specific user
    for (const key of permissionCache.keys()) {
      if (key.startsWith(`${userId}:`)) {
        permissionCache.delete(key);
      }
    }
  } else {
    // Clear all
    permissionCache.clear();
    permissionCacheExpiry = 0;
  }
}

