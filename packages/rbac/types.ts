/**
 * RBAC System Type Definitions
 *
 * @package @saas-starter/rbac
 */

// ============================================================================
// Core Types
// ============================================================================

export type RoleSlug =
  | 'super_admin'
  | 'tenant_admin'
  | 'organization_manager'
  | 'member'
  | 'viewer'
  | 'guest';

export type PermissionScope = 'SYSTEM' | 'TENANT' | 'PROJECT';

export type PermissionAction =
  | 'create'
  | 'read'
  | 'update'
  | 'delete'
  | 'view'
  | 'edit'
  | 'manage'
  | 'export'
  | 'import'
  | string; // Allow custom actions

// ============================================================================
// Database Models (matching Prisma schema)
// ============================================================================

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description: string | null;
  isSystem: boolean;
  isActive: boolean;
  tenantId: string | null;
  projectId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Role {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isSystem: boolean;
  isActive: boolean;
  level: number;
  tenantId: string | null;
  projectId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RolePermission {
  id: string;
  roleId: string;
  permissionId: string;
  isActive: boolean;
  grantedAt: Date;
  grantedBy: string | null;
}

export interface UserRole {
  id: string;
  userId: string;
  roleId: string;
  isActive: boolean;
  assignedAt: Date;
  assignedBy: string | null;
  expiresAt: Date | null;
}

// ============================================================================
// Service Types
// ============================================================================

export interface UserPermissions {
  permissions: string[];
  role: string;
  isSuper: boolean;
}

export interface PermissionCheck {
  hasPermission: (permission: string | string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  canView: (feature: string) => boolean;
  canCreate: (resource: string) => boolean;
  canUpdate: (resource: string) => boolean;
  canDelete: (resource: string) => boolean;
  permissions: string[];
  role: string | null;
  isLoading: boolean;
  error: string | null;
}

// ============================================================================
// UI Mapping Types
// ============================================================================

export interface PermissionUIMapping {
  page: string;
  uiElement: string;
  controls: string;
  example: string;
  category:
    | 'View'
    | 'Create'
    | 'Edit'
    | 'Delete'
    | 'Data'
    | 'Manage'
    | 'General';
}

export interface PermissionMappings {
  [key: string]: PermissionUIMapping;
}

// ============================================================================
// Component Props
// ============================================================================

export interface PermissionGateProps {
  permission: string | string[];
  requireAll?: boolean;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export interface RoleGuardProps {
  allowedRoles: RoleSlug[];
  fallbackPath?: string;
  fallbackComponent?: React.ReactNode;
  children: React.ReactNode;
}

// ============================================================================
// Manager Types
// ============================================================================

export interface PermissionDependency {
  permission: string;
  dependsOn: string[];
  description?: string;
}

export interface RoleTemplate {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isSystem?: boolean;
  category?: string;
}

export interface BulkAssignmentOptions {
  userIds: string[];
  roleIds: string[];
  removeExisting?: boolean;
}

export interface CloneRoleOptions {
  sourceRoleId: string;
  newRoleName: string;
  newRoleSlug: string;
  description?: string;
  includePermissions?: boolean;
}

// ============================================================================
// Cache Types
// ============================================================================

export interface PermissionCache {
  permissions: string[];
  timestamp: number;
}

export interface RoleHierarchyCache {
  level: number;
  timestamp: number;
}

// ============================================================================
// Configuration Types
// ============================================================================

export interface RBACConfig {
  cacheTTL?: number; // Cache time-to-live in milliseconds
  enableAudit?: boolean; // Enable audit logging
  strictMode?: boolean; // Strict permission checking
  multiTenant?: boolean; // Multi-tenant support
  projectScoped?: boolean; // Project-scoped permissions
}

export interface RBACInitOptions {
  permissions?: Permission[];
  roles?: Role[];
  dependencies?: PermissionDependency[];
  templates?: RoleTemplate[];
  config?: RBACConfig;
}

// ============================================================================
// Query Types
// ============================================================================

export interface PermissionQuery {
  resource?: string;
  action?: string;
  search?: string;
  tenantId?: string | null;
  projectId?: string | null;
  isSystem?: boolean;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface RoleQuery {
  slug?: string;
  search?: string;
  tenantId?: string | null;
  projectId?: string | null;
  isSystem?: boolean;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

// ============================================================================
// Response Types
// ============================================================================

export interface PermissionResponse {
  success: boolean;
  data?: Permission | Permission[];
  error?: string;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

export interface RoleResponse {
  success: boolean;
  data?: Role | Role[];
  error?: string;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

// ============================================================================
// Utility Types
// ============================================================================

export type PermissionString = `${string}:${string}`;

export type RoleLevel = number; // 0-100 scale

export interface RoleHierarchy {
  [roleSlug: string]: RoleLevel;
}

// ============================================================================
// Export All
// ============================================================================

export type {
  // Re-export for convenience
  Permission as RBACPermission,
  Role as RBACRole,
  RolePermission as RBACRolePermission,
  UserRole as RBACUserRole,
};
