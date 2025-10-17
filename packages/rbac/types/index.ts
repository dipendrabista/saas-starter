/**
 * RBAC Module - Core Types
 * 
 * Type definitions for the modular RBAC system
 */

export type RoleScope = 'system' | 'tenant' | 'organization' | 'project';
export type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'manage' | 'execute';

/**
 * Role Definition
 */
export interface Role {
  id: string;
  name: string;
  slug: string;
  description?: string;
  isSystem: boolean;
  isActive: boolean;
  tenantId?: string | null;
  organizationId?: string | null;
  projectId?: string | null;
  createdAt: Date;
  updatedAt: Date;
  permissions?: Permission[];
  userCount?: number;
  permissionCount?: number;
}

/**
 * Permission Definition
 */
export interface Permission {
  id: string;
  name: string;
  slug: string;
  description?: string;
  resource: string;
  action: string;
  isSystem: boolean;
  isActive: boolean;
  tenantId?: string | null;
  organizationId?: string | null;
  projectId?: string | null;
  createdAt: Date;
  updatedAt: Date;
  dependencies?: string[]; // Permission IDs this depends on
}

/**
 * Permission Dependency
 */
export interface PermissionDependency {
  permissionId: string;
  dependsOnId: string;
  isRequired: boolean;
}

/**
 * Role Template
 */
export interface RoleTemplate {
  id: string;
  name: string;
  description: string;
  category: 'sales' | 'support' | 'finance' | 'operations' | 'custom';
  permissions: string[]; // Permission slugs
  isPublic: boolean;
}

/**
 * User Role Assignment
 */
export interface UserRole {
  id: string;
  userId: string;
  roleId: string;
  isActive: boolean;
  grantedBy?: string;
  expiresAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Role Permission Assignment
 */
export interface RolePermission {
  id: string;
  roleId: string;
  permissionId: string;
  isActive: boolean;
  grantedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Permission Check Context
 */
export interface PermissionContext {
  userId: string;
  tenantId?: string;
  organizationId?: string;
  projectId?: string;
  resourceId?: string;
}

/**
 * RBAC Configuration
 */
export interface RBACConfig {
  enableMultiTenant: boolean;
  enableRoleHierarchy: boolean;
  enablePermissionDependencies: boolean;
  enableTimeBasedPermissions: boolean;
  enableAuditLogging: boolean;
  cacheStrategy: 'memory' | 'redis' | 'none';
  cacheTTL?: number; // seconds
}

/**
 * Permission Check Result
 */
export interface PermissionCheckResult {
  allowed: boolean;
  reason?: string;
  missingPermissions?: string[];
}

/**
 * Bulk Role Assignment
 */
export interface BulkRoleAssignment {
  userIds: string[];
  roleId: string;
  grantedBy: string;
  expiresAt?: Date;
}

/**
 * Role Clone Options
 */
export interface RoleCloneOptions {
  sourceRoleId: string;
  newRoleName: string;
  newRoleSlug?: string;
  includePermissions: boolean;
  tenantId?: string;
}

/**
 * Permission Diff
 */
export interface PermissionDiff {
  added: Permission[];
  removed: Permission[];
  unchanged: Permission[];
}

/**
 * RBAC Statistics
 */
export interface RBACStats {
  totalRoles: number;
  totalPermissions: number;
  totalUsers: number;
  systemRoles: number;
  customRoles: number;
  activeUsers: number;
  recentActivity: {
    action: string;
    timestamp: Date;
    actor: string;
  }[];
}

