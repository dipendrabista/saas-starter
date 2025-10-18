/**
 * Authentication Types
 *
 * TypeScript types and interfaces for the authentication system.
 * Copy this file to your new project for type safety.
 */

import { User, Project, Organization, Role, Permission } from '@prisma/client';

// Extended user types with relationships
export interface AuthUser extends User {
  project?: Project | null;
  organization?: Organization | null;
  userRoles?: (UserRole & { role: Role })[];
  userPermissions?: (UserPermission & { permission: Permission })[];
}

export interface UserRole {
  id: string;
  userId: string;
  roleId: string;
  assignedAt: Date;
  assignedBy?: string | null;
  expiresAt?: Date | null;
  isActive: boolean;
  role: Role;
}

export interface UserPermission {
  id: string;
  userId: string;
  permissionId: string;
  grantedAt: Date;
  grantedBy?: string | null;
  expiresAt?: Date | null;
  isActive: boolean;
  permission: Permission;
}

// Authentication context
export interface AuthContext {
  user: AuthUser | null;
  project: Project | null;
  organization: Organization | null;
  roles: Role[];
  permissions: Permission[];
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Login/Register types
export interface LoginCredentials {
  email: string;
  password: string;
  projectSlug?: string;
  organizationSlug?: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  projectSlug?: string;
  organizationSlug?: string;
  projectName?: string;
  organizationName?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: AuthUser;
  message?: string;
  error?: string;
  requiresVerification?: boolean;
}

// Project/Organization types
export interface ProjectConfig {
  id: string;
  name: string;
  slug: string;
  description?: string;
  settings: ProjectSettings;
  roles: RoleConfig[];
  permissions: PermissionConfig[];
}

export interface OrganizationConfig {
  id: string;
  name: string;
  slug: string;
  description?: string;
  projectId: string;
  settings: OrganizationSettings;
}

export interface ProjectSettings {
  allowSelfRegistration: boolean;
  requireEmailVerification: boolean;
  defaultRole: string;
  maxUsers?: number;
  features: string[];
  branding?: {
    logo?: string;
    primaryColor?: string;
    secondaryColor?: string;
  };
}

export interface OrganizationSettings {
  allowSelfRegistration: boolean;
  requireApproval: boolean;
  defaultRole: string;
  maxUsers?: number;
  features: string[];
}

// Role and Permission types
export interface RoleConfig {
  id?: string;
  name: string;
  slug: string;
  description?: string;
  isSystem: boolean;
  permissions: string[]; // Permission slugs
}

export interface PermissionConfig {
  id?: string;
  name: string;
  resource: string;
  action: string;
  description?: string;
  conditions?: Record<string, any>;
  isSystem: boolean;
}

// Template types
export interface ProjectTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  settings: ProjectSettings;
  roles: RoleConfig[];
  permissions: PermissionConfig[];
}

// Session types
export interface SessionData {
  user: AuthUser;
  project?: Project;
  organization?: Organization;
  roles: Role[];
  permissions: Permission[];
  expiresAt: Date;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  code?: string;
}

// Authentication Response types
export interface AuthResponse {
  success: boolean;
  user?: AuthUser;
  accessToken?: string;
  refreshToken?: string;
  message?: string;
  error?: string;
}

// Validation types
export interface ValidationError {
  field: string;
  message: string;
  code?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

// Permission check types
export interface PermissionCheck {
  resource: string;
  action: string;
  conditions?: Record<string, any>;
  context?: Record<string, any>;
}

export interface PermissionResult {
  allowed: boolean;
  reason?: string;
  conditions?: Record<string, any>;
}

// User management types
export interface UserCreateData {
  name: string;
  email: string;
  password?: string;
  projectId?: string;
  organizationId?: string;
  roles?: string[];
  permissions?: string[];
  isActive?: boolean;
}

export interface UserUpdateData {
  name?: string;
  email?: string;
  isActive?: boolean;
  roles?: string[];
  permissions?: string[];
}

export interface UserListFilters {
  projectId?: string;
  organizationId?: string;
  role?: string;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UserListResponse {
  users: AuthUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Role management types
export interface RoleCreateData {
  name: string;
  slug: string;
  description?: string;
  projectId?: string;
  organizationId?: string;
  permissions: string[];
  isSystem?: boolean;
}

export interface RoleUpdateData {
  name?: string;
  description?: string;
  permissions?: string[];
  isActive?: boolean;
}

// Permission management types
export interface PermissionCreateData {
  name: string;
  resource: string;
  action: string;
  description?: string;
  projectId?: string;
  conditions?: Record<string, any>;
  isSystem?: boolean;
}

export interface PermissionUpdateData {
  name?: string;
  description?: string;
  conditions?: Record<string, any>;
  isActive?: boolean;
}

// Audit types
export interface AuditLogData {
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

// Configuration types
export interface AuthConfig {
  jwt: {
    secret: string;
    expiresIn: string;
    refreshExpiresIn: string;
  };
  bcrypt: {
    rounds: number;
  };
  email: {
    from: string;
    verificationUrl: string;
    resetPasswordUrl: string;
  };
  project: {
    defaultTemplate: string;
    allowCustomTemplates: boolean;
  };
  security: {
    maxLoginAttempts: number;
    lockoutDuration: number;
    requireStrongPasswords: boolean;
  };
}

// Error types
export class AuthError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export class PermissionError extends Error {
  constructor(
    message: string,
    public resource: string,
    public action: string
  ) {
    super(message);
    this.name = 'PermissionError';
  }
}

export class ValidationError extends Error {
  constructor(
    message: string,
    public errors: ValidationError[]
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}
