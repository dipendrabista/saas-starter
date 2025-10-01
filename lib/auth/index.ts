/**
 * Authentication Module Index
 *
 * Centralized exports for the complete authentication and authorization module.
 * Copy this file to your new project for easy module imports.
 */

// Core services
export { authService } from './service';
export {
  simpleAuthService,
  login,
  register,
  getUserById,
} from './simple-service';
export {
  login as testLogin,
  register as testRegister,
  getUserById as testGetUserById,
  type TestUser,
  type TestAuthResponse,
  type TestLoginCredentials,
  type TestRegisterData,
} from './test-service';
export { authorizationService } from './authorization';

// Configuration
export { AUTH_CONFIG } from './config';

// Types
export type {
  AuthUser,
  UserRole,
  UserPermission,
  AuthContext,
  LoginCredentials,
  RegisterData,
  AuthResponse,
  ProjectConfig,
  OrganizationConfig,
  ProjectSettings,
  OrganizationSettings,
  RoleConfig,
  PermissionConfig,
  ProjectTemplate,
  SessionData,
  ApiResponse,
  ValidationError,
  ValidationResult,
  PermissionCheck,
  PermissionResult,
  UserCreateData,
  UserUpdateData,
  UserListFilters,
  UserListResponse,
  RoleCreateData,
  RoleUpdateData,
  PermissionCreateData,
  PermissionUpdateData,
  AuditLogData,
  AuthConfig,
} from './types';

// Re-export components for convenience
export {
  UserManagement,
  RoleManagement,
  PermissionManagement,
  ProjectConfiguration,
  AuthProvider,
  withAuth,
  useAuthContext,
  useProtectedRoute,
} from '@/components/auth';

// Re-export hooks for convenience
export { useAuth } from '@/hooks/useAuth';
