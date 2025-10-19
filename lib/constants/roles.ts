import { logger } from '@/lib/logger';
/**
 * Role Constants - FALLBACK ONLY
 *
 * ⚠️ WARNING: This file is ONLY used as a fallback when database is unavailable.
 *
 * PRIMARY SOURCE OF TRUTH: Database (Permission & RolePermission tables)
 *
 * These constants are used ONLY when:
 * 1. Database connection fails
 * 2. Initial bootstrap before database is seeded
 * 3. Development/testing without databaser
 *
 *
 * For production, ALL permissions come from database via:
 * - Frontend: usePermissions() hook → /api/rbac/user-permissions
 * - Backend: userHasPermission() → lib/rbac/permission-service.ts
 *
 * DO NOT add permissions here for production use!
 * Add them in database via /admin/rbac dashboard.
 */

// ============================================================================
// ROLE DEFINITIONS (must match database slugs exactly)
// ============================================================================

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  TENANT_ADMIN: 'tenant_admin',
  ORGANIZATION_MANAGER: 'organization_manager',
  MEMBER: 'member',
  VIEWER: 'viewer',
  GUEST: 'guest',
} as const;

export type RoleSlug = (typeof ROLES)[keyof typeof ROLES];

// Backward compatibility - export as ROLE enum
export enum ROLE {
  SUPER_ADMIN = 'super_admin',
  TENANT_ADMIN = 'tenant_admin',
  ORGANIZATION_MANAGER = 'organization_manager',
  MEMBER = 'member',
  VIEWER = 'viewer',
  GUEST = 'guest',
}

// Helper to normalize role (for backward compatibility)
export function normalizeRole(role: string): RoleSlug {
  const lower = role.toLowerCase().replace(/-/g, '_');

  // Check if it's a valid role
  if (Object.values(ROLES).includes(lower as RoleSlug)) {
    return lower as RoleSlug;
  }

  // Fallback to member
  logger.warn(`Unknown role: ${role}, defaulting to member`);
  return ROLES.MEMBER;
}

// ============================================================================
// DISPLAY NAMES (for UI labels)
// ============================================================================

export const ROLE_DISPLAY_NAMES: Record<RoleSlug, string> = {
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.TENANT_ADMIN]: 'Tenant Administrator',
  [ROLES.ORGANIZATION_MANAGER]: 'Organization Manager',
  [ROLES.MEMBER]: 'Member',
  [ROLES.VIEWER]: 'Viewer',
  [ROLES.GUEST]: 'Guest',
};

// ============================================================================
// DESCRIPTIONS (for UI hints)
// ============================================================================

export const ROLE_DESCRIPTIONS: Record<RoleSlug, string> = {
  [ROLES.SUPER_ADMIN]: 'Full system access across all tenants',
  [ROLES.TENANT_ADMIN]: 'Full administrative access to tenant resources',
  [ROLES.ORGANIZATION_MANAGER]: 'Manages organization-level resources',
  [ROLES.MEMBER]: 'Standard user with basic access',
  [ROLES.VIEWER]: 'Read-only access',
  [ROLES.GUEST]: 'Limited access for external users',
};

// ============================================================================
// ROLE HIERARCHY (for role comparison)
// ============================================================================

export const ROLE_HIERARCHY: Record<RoleSlug, number> = {
  [ROLES.SUPER_ADMIN]: 100,
  [ROLES.TENANT_ADMIN]: 80,
  [ROLES.ORGANIZATION_MANAGER]: 60,
  [ROLES.MEMBER]: 40,
  [ROLES.VIEWER]: 20,
  [ROLES.GUEST]: 10,
};

// ============================================================================
// FALLBACK PERMISSIONS (ONLY used when database is unavailable)
// ============================================================================

/**
 * ⚠️ WARNING: DO NOT USE THIS FOR PERMISSION CHECKS IN PRODUCTION
 *
 * These are FALLBACK permissions only.
 *
 * Production uses:
 * - Frontend: usePermissions() → fetches from database
 * - Backend: userHasPermission() → queries database
 *
 * This is only used when database connection fails.
 */
export const ROLE_PERMISSIONS: Record<RoleSlug, string[]> = {
  [ROLES.SUPER_ADMIN]: ['*:*'], // Wildcard = all permissions

  [ROLES.TENANT_ADMIN]: [
    // Basic permissions for fallback
    'dashboard:view_admin',
    'user:read',
    'organization:read',
    'settings:read',
    'audit:read',
    'rbac:view_dashboard',
  ],

  [ROLES.ORGANIZATION_MANAGER]: [
    'dashboard:view_admin',
    'user:read',
    'organization:read',
    'audit:read',
  ],

  [ROLES.MEMBER]: ['dashboard:view_member', 'user:read', 'organization:read'],

  [ROLES.VIEWER]: ['dashboard:view', 'user:read'],

  [ROLES.GUEST]: ['project:read'],
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get role display name
 */
export function getRoleDisplayName(slug: string): string {
  return ROLE_DISPLAY_NAMES[slug as RoleSlug] || slug;
}

/**
 * Check if a role has permission (FALLBACK ONLY - use database in production)
 *
 * ⚠️ WARNING: This function is ONLY for fallback scenarios.
 *
 * In production, use:
 * - Frontend: const { hasPermission } = usePermissions();
 * - Backend: await userHasPermission(userId, 'resource:action');
 */
export function hasPermission(userRole: RoleSlug, permission: string): boolean {
  const rolePermissions = ROLE_PERMISSIONS[userRole];

  if (!rolePermissions) {
    logger.warn(`Unknown role: ${userRole} - using database permissions`);
    return false;
  }

  // Super admin has all permissions
  if (rolePermissions.includes('*:*')) {
    return true;
  }

  // Check exact match
  if (rolePermissions.includes(permission)) {
    return true;
  }

  // Check wildcard match
  const [resource] = permission.split(':');
  if (rolePermissions.includes(`${resource}:*`)) {
    return true;
  }

  return false;
}

/**
 * Validate if a string is a valid role slug
 */
export function isValidRole(role: string): role is RoleSlug {
  return Object.values(ROLES).includes(role as RoleSlug);
}

// ============================================================================
// REMINDER: This file is for FALLBACK ONLY
// ============================================================================

/**
 * 📌 IMPORTANT NOTES:
 *
 * 1. PRIMARY SOURCE: Database (Permission & RolePermission tables)
 * 2. THIS FILE: Fallback when database unavailable
 * 3. PRODUCTION: Always uses database
 * 4. TO ADD PERMISSIONS: Use /admin/rbac dashboard, NOT this file
 * 5. TO CHANGE ROLES: Use database, NOT this file
 *
 * This file should RARELY need updates.
 * Most changes happen in database via UI.
 */
