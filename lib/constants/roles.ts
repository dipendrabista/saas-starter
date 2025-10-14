/**
 * Role Constants for Full Saas Starter
 * 
 * Defines user roles and their associated permissions
 */

export enum ROLE {
  SUPER_ADMIN = "super_admin",
  ADMIN = "admin", 
  MANAGER = "manager",
  USER = "user",
}

export const ROLE_DISPLAY_NAMES: Record<ROLE, string> = {
  [ROLE.SUPER_ADMIN]: "Super Admin",
  [ROLE.ADMIN]: "Admin",
  [ROLE.MANAGER]: "Manager", 
  [ROLE.USER]: "User",
}

export const ROLE_DESCRIPTIONS: Record<ROLE, string> = {
  [ROLE.SUPER_ADMIN]: "Full system access with all permissions",
  [ROLE.ADMIN]: "Administrative access to manage users and settings",
  [ROLE.MANAGER]: "Management access to view and update resources",
  [ROLE.USER]: "Standard user access with basic permissions",
}

export const ROLE_PERMISSIONS: Record<ROLE, string[]> = {
  [ROLE.SUPER_ADMIN]: ["*:*"], // All permissions
  [ROLE.ADMIN]: [
    "user:create",
    "user:read", 
    "user:update",
    "user:delete",
    "project:read",
    "project:update",
    "billing:read",
    "billing:update",
    "analytics:read",
  ],
  [ROLE.MANAGER]: [
    "user:read",
    "user:update", 
    "project:read",
    "billing:read",
    "analytics:read",
  ],
  [ROLE.USER]: [
    "user:read",
    "project:read",
    "billing:read",
  ],
}
