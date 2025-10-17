/**
 * RBAC System - Main Entry Point
 * 
 * Centralized export for all RBAC functionality
 * Now includes modular features!
 */

// ===== EXISTING RBAC SYSTEM =====

// Permission Checker
export {
  PermissionChecker,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  isSuperAdmin,
  hasRole,
} from './permission-checker';

export type {
  PermissionContext,
  CheckPermissionOptions,
  PermissionResult,
} from './permission-checker';

// Role Manager
export { RoleManager } from './role-manager';

export type {
  CreateRoleInput,
  UpdateRoleInput,
  AssignRoleInput,
} from './role-manager';

// Middleware
export {
  requirePermission,
  requireAnyPermission,
  requireAllPermissions,
  requireSuperAdmin,
  requireRole,
  requireResourceOwnership,
  composeMiddleware,
  permissions,
  roles,
  resources,
} from './middleware';

export type {
  AuthContext,
  RequirePermissionOptions,
} from './middleware';

// ===== NEW MODULAR FEATURES =====

// Export everything from the modular RBAC package
export {
  RBAC,
  rbac,
  getPermissionDependencyManager,
  getRoleTemplateManager,
  getRoleCloningManager,
  getBulkAssignmentManager,
  DEFAULT_PERMISSION_DEPENDENCIES,
  DEFAULT_ROLE_TEMPLATES,
} from '@/packages/rbac';

// Export all types from modular package
export type {
  Role,
  Permission,
  PermissionDependency,
  RoleTemplate,
  UserRole,
  RolePermission,
  PermissionContext as ModularPermissionContext,
  RBACConfig,
  PermissionCheckResult,
  BulkRoleAssignment,
  RoleCloneOptions,
  PermissionDiff,
  RBACStats,
} from '@/packages/rbac';

// Constants
export * from './constants';

// Utils
export * from './utils';

