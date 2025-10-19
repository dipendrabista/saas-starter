/**
 * Dynamic Role Hierarchy System
 *
 * Fetches role hierarchy from database with in-memory caching
 * Falls back to constants if database is unavailable
 */

import { prisma } from '@/lib/db';
import { ROLE_HIERARCHY, ROLE, normalizeRole } from '@/lib/constants/roles';
import { logger } from '@/lib/logger';

// In-memory cache
let roleHierarchyCache: Record<string, number> | null = null;
let lastCacheUpdate: number = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Get role hierarchy from database or cache
 */
export async function getRoleHierarchy(): Promise<Record<string, number>> {
  // Return cached hierarchy if still valid
  if (roleHierarchyCache && Date.now() - lastCacheUpdate < CACHE_TTL) {
    return roleHierarchyCache;
  }

  try {
    // Fetch all system roles from database
    const systemRoles = await prisma.role.findMany({
      where: {
        isSystem: true,
        tenantId: null,
        organizationId: null,
        projectId: null,
      },
      select: {
        slug: true,
        name: true,
      },
    });

    // Build hierarchy map from database
    const hierarchy: Record<string, number> = {};

    // Map database roles to hierarchy levels
    // Priority: Use ROLE_HIERARCHY from constants as fallback
    systemRoles.forEach((role) => {
      const normalizedSlug = role.slug.toUpperCase();

      // Try to find in ROLE_HIERARCHY
      const roleKey = Object.keys(ROLE_HIERARCHY).find(
        (key) =>
          key.toUpperCase() === normalizedSlug ||
          key.toUpperCase() === normalizedSlug.replace(/_/g, '')
      );

      if (roleKey) {
        hierarchy[normalizedSlug] = ROLE_HIERARCHY[roleKey as ROLE];
      } else {
        // Default hierarchy for unknown roles
        // Lower than GUEST (10) for safety
        hierarchy[normalizedSlug] = 5;
      }
    });

    // Add legacy mappings
    if (hierarchy['tenant_admin']) {
      hierarchy['tenant_admin'] = hierarchy['tenant_admin'];
    }
    if (hierarchy['organization_manager']) {
      hierarchy['organization_manager'] = hierarchy['organization_manager'];
    }
    if (hierarchy['member']) {
      hierarchy['member'] = hierarchy['member'];
    }

    // Update cache
    roleHierarchyCache = hierarchy;
    lastCacheUpdate = Date.now();

    return hierarchy;
  } catch (error) {
    logger.error('Failed to fetch role hierarchy from database:', error as Error);

    // Fallback to constants
    if (roleHierarchyCache) {
      return roleHierarchyCache;
    }

    // Last resort: return constants
    return ROLE_HIERARCHY;
  }
}

/**
 * Check if a user role meets the required role level
 */
export async function hasRoleLevel(
  userRole: string,
  requiredRole: string
): Promise<boolean> {
  try {
    const hierarchy = await getRoleHierarchy();

    // Normalize roles
    const normalizedUserRole = userRole.toUpperCase().replace(/-/g, '_');
    const normalizedRequiredRole = requiredRole
      .toUpperCase()
      .replace(/-/g, '_');

    const userLevel = hierarchy[normalizedUserRole] || 0;
    const requiredLevel = hierarchy[normalizedRequiredRole] || 0;

    return userLevel >= requiredLevel;
  } catch (error) {
    logger.error('Error checking role level:', error as Error);
    return false;
  }
}

/**
 * Clear role hierarchy cache (call after role updates)
 */
export function clearRoleHierarchyCache(): void {
  roleHierarchyCache = null;
  lastCacheUpdate = 0;
  logger.info('Role hierarchy cache cleared');
}

/**
 * Get role level for a specific role
 */
export async function getRoleLevel(role: string): Promise<number> {
  const hierarchy = await getRoleHierarchy();
  const normalizedRole = role.toUpperCase().replace(/-/g, '_');
  return hierarchy[normalizedRole] || 0;
}

/**
 * Synchronous version using constants (for non-async contexts)
 */
export function hasRoleLevelSync(
  userRole: string,
  requiredRole: string
): boolean {
  try {
    const normalizedUserRole = normalizeRole(userRole);
    const normalizedRequiredRole = normalizeRole(requiredRole);

    const userLevel = ROLE_HIERARCHY[normalizedUserRole] || 0;
    const requiredLevel = ROLE_HIERARCHY[normalizedRequiredRole] || 0;

    return userLevel >= requiredLevel;
  } catch (error) {
    logger.error('Error in hasRoleLevelSync:', error as Error);
    return false;
  }
}
