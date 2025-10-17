/**
 * RBAC Constants
 *
 * Define all standard resources, actions, and default roles
 */

// ===== RESOURCES =====

export const RESOURCES = {
  // User Management
  USER: 'user',
  PROFILE: 'profile',
  TEAM: 'team',

  // Organization Management
  ORGANIZATION: 'organization',
  ORG_SETTINGS: 'org_settings',
  ORG_TEAM: 'org_team',

  // Tenant Management
  TENANT: 'tenant',
  TENANT_SETTINGS: 'tenant_settings',

  // Project Management
  PROJECT: 'project',
  PROJECT_SETTINGS: 'project_settings',

  // Role & Permission Management
  ROLE: 'role',
  PERMISSION: 'permission',

  // Billing & Subscription
  BILLING: 'billing',
  SUBSCRIPTION: 'subscription',
  INVOICE: 'invoice',

  // Content Management
  FILE: 'file',
  DOCUMENT: 'document',

  // System Management
  AUDIT_LOG: 'audit_log',
  SYSTEM_SETTINGS: 'system_settings',
  API_KEY: 'api_key',

  // Integrations
  INTEGRATION: 'integration',
  WEBHOOK: 'webhook',

  // Analytics
  ANALYTICS: 'analytics',
  REPORT: 'report',
} as const;

// ===== ACTIONS =====

export const ACTIONS = {
  // Basic CRUD
  CREATE: 'create',
  READ: 'read',
  UPDATE: 'update',
  DELETE: 'delete',

  // List & Search
  LIST: 'list',
  SEARCH: 'search',

  // Advanced
  EXPORT: 'export',
  IMPORT: 'import',
  SHARE: 'share',

  // User Management
  INVITE: 'invite',
  REMOVE: 'remove',
  SUSPEND: 'suspend',
  ACTIVATE: 'activate',

  // Organization
  SWITCH: 'switch',
  JOIN: 'join',
  LEAVE: 'leave',

  // Permissions
  GRANT: 'grant',
  REVOKE: 'revoke',
  ASSIGN: 'assign',

  // Billing
  CHARGE: 'charge',
  REFUND: 'refund',
  VIEW_PAYMENT: 'view_payment',

  // System
  CONFIGURE: 'configure',
  MAINTAIN: 'maintain',
  BACKUP: 'backup',
  RESTORE: 'restore',
} as const;

// ===== PERMISSION SCOPES =====

export const SCOPES = {
  GLOBAL: 'global',
  TENANT: 'tenant',
  ORGANIZATION: 'organization',
  PROJECT: 'project',
  OWN: 'own', // Only own resources
} as const;

// ===== DEFAULT ROLES =====

export const DEFAULT_ROLES = {
  SUPER_ADMIN: {
    slug: 'super_admin',
    name: 'Super Admin',
    description: 'Full system access across all tenants and organizations',
    level: 100,
    color: '#EF4444',
    icon: 'Shield',
    isSystem: true,
    isDefault: false,
  },

  TENANT_ADMIN: {
    slug: 'admin',
    name: 'Admin',
    description: 'Full access within tenant/organization',
    level: 90,
    color: '#F59E0B',
    icon: 'ShieldCheck',
    isSystem: true,
    isDefault: false,
  },

  MANAGER: {
    slug: 'manager',
    name: 'Manager',
    description: 'Manage team members and moderate content',
    level: 70,
    color: '#3B82F6',
    icon: 'Users',
    isSystem: true,
    isDefault: false,
  },

  MEMBER: {
    slug: 'member',
    name: 'Member',
    description: 'Standard member with basic access',
    level: 50,
    color: '#10B981',
    icon: 'User',
    isSystem: true,
    isDefault: false,
  },

  VIEWER: {
    slug: 'viewer',
    name: 'Viewer',
    description: 'Read-only access',
    level: 10,
    color: '#6B7280',
    icon: 'Eye',
    isSystem: true,
    isDefault: true, // Default role for new users
  },
} as const;

// ===== PERMISSION CATEGORIES =====

export const PERMISSION_CATEGORIES = {
  GENERAL: 'general',
  TENANT_ADMIN: 'tenant_admin',
  BILLING: 'billing',
  SECURITY: 'security',
  CONTENT: 'content',
  ANALYTICS: 'analytics',
  INTEGRATION: 'integration',
  SYSTEM: 'system',
} as const;

// ===== DEFAULT PERMISSIONS =====

export const DEFAULT_PERMISSIONS = {
  // User Management
  USER_READ: {
    resource: RESOURCES.USER,
    action: ACTIONS.READ,
    name: 'user:read',
    displayName: 'View Users',
    description: 'View user profiles and information',
    category: PERMISSION_CATEGORIES.GENERAL,
    scope: SCOPES.TENANT,
  },
  USER_CREATE: {
    resource: RESOURCES.USER,
    action: ACTIONS.CREATE,
    name: 'user:create',
    displayName: 'Create Users',
    description: 'Create new user accounts',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
  },
  USER_UPDATE: {
    resource: RESOURCES.USER,
    action: ACTIONS.UPDATE,
    name: 'user:update',
    displayName: 'Update Users',
    description: 'Modify user accounts',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
  },
  USER_DELETE: {
    resource: RESOURCES.USER,
    action: ACTIONS.DELETE,
    name: 'user:delete',
    displayName: 'Delete Users',
    description: 'Remove user accounts',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
    isDangerous: true,
  },
  USER_INVITE: {
    resource: RESOURCES.USER,
    action: ACTIONS.INVITE,
    name: 'user:invite',
    displayName: 'Invite Users',
    description: 'Send user invitations',
    category: PERMISSION_CATEGORIES.GENERAL,
    scope: SCOPES.TENANT,
  },

  // Organization Management
  ORG_READ: {
    resource: RESOURCES.ORGANIZATION,
    action: ACTIONS.READ,
    name: 'org:read',
    displayName: 'View Organizations',
    description: 'View organization details',
    category: PERMISSION_CATEGORIES.GENERAL,
    scope: SCOPES.TENANT,
  },
  ORG_CREATE: {
    resource: RESOURCES.ORGANIZATION,
    action: ACTIONS.CREATE,
    name: 'org:create',
    displayName: 'Create Organizations',
    description: 'Create new organizations',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
  },
  ORG_UPDATE: {
    resource: RESOURCES.ORGANIZATION,
    action: ACTIONS.UPDATE,
    name: 'org:update',
    displayName: 'Update Organizations',
    description: 'Modify organization settings',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.ORGANIZATION,
  },
  ORG_DELETE: {
    resource: RESOURCES.ORGANIZATION,
    action: ACTIONS.DELETE,
    name: 'org:delete',
    displayName: 'Delete Organizations',
    description: 'Remove organizations',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
    isDangerous: true,
  },
  ORG_SWITCH: {
    resource: RESOURCES.ORGANIZATION,
    action: ACTIONS.SWITCH,
    name: 'org:switch',
    displayName: 'Switch Organizations',
    description: 'Switch between organizations',
    category: PERMISSION_CATEGORIES.GENERAL,
    scope: SCOPES.TENANT,
  },

  // Role Management
  ROLE_READ: {
    resource: RESOURCES.ROLE,
    action: ACTIONS.READ,
    name: 'role:read',
    displayName: 'View Roles',
    description: 'View role definitions',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
  },
  ROLE_CREATE: {
    resource: RESOURCES.ROLE,
    action: ACTIONS.CREATE,
    name: 'role:create',
    displayName: 'Create Roles',
    description: 'Create custom roles',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
  },
  ROLE_UPDATE: {
    resource: RESOURCES.ROLE,
    action: ACTIONS.UPDATE,
    name: 'role:update',
    displayName: 'Update Roles',
    description: 'Modify role definitions',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
  },
  ROLE_DELETE: {
    resource: RESOURCES.ROLE,
    action: ACTIONS.DELETE,
    name: 'role:delete',
    displayName: 'Delete Roles',
    description: 'Remove custom roles',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
    isDangerous: true,
  },
  ROLE_ASSIGN: {
    resource: RESOURCES.ROLE,
    action: ACTIONS.ASSIGN,
    name: 'role:assign',
    displayName: 'Assign Roles',
    description: 'Assign roles to users',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
  },

  // Permission Management
  PERMISSION_READ: {
    resource: RESOURCES.PERMISSION,
    action: ACTIONS.READ,
    name: 'permission:read',
    displayName: 'View Permissions',
    description: 'View permission definitions',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
  },
  PERMISSION_GRANT: {
    resource: RESOURCES.PERMISSION,
    action: ACTIONS.GRANT,
    name: 'permission:grant',
    displayName: 'Grant Permissions',
    description: 'Grant permissions to roles/users',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
  },
  PERMISSION_REVOKE: {
    resource: RESOURCES.PERMISSION,
    action: ACTIONS.REVOKE,
    name: 'permission:revoke',
    displayName: 'Revoke Permissions',
    description: 'Revoke permissions from roles/users',
    category: PERMISSION_CATEGORIES.TENANT_ADMIN,
    scope: SCOPES.TENANT,
  },

  // Billing
  BILLING_READ: {
    resource: RESOURCES.BILLING,
    action: ACTIONS.READ,
    name: 'billing:read',
    displayName: 'View Billing',
    description: 'View billing information',
    category: PERMISSION_CATEGORIES.BILLING,
    scope: SCOPES.TENANT,
  },
  BILLING_UPDATE: {
    resource: RESOURCES.BILLING,
    action: ACTIONS.UPDATE,
    name: 'billing:update',
    displayName: 'Update Billing',
    description: 'Modify billing settings',
    category: PERMISSION_CATEGORIES.BILLING,
    scope: SCOPES.TENANT,
  },

  // Audit Logs
  AUDIT_READ: {
    resource: RESOURCES.AUDIT_LOG,
    action: ACTIONS.READ,
    name: 'audit:read',
    displayName: 'View Audit Logs',
    description: 'View system audit logs',
    category: PERMISSION_CATEGORIES.SECURITY,
    scope: SCOPES.TENANT,
  },
  AUDIT_EXPORT: {
    resource: RESOURCES.AUDIT_LOG,
    action: ACTIONS.EXPORT,
    name: 'audit:export',
    displayName: 'Export Audit Logs',
    description: 'Export audit logs',
    category: PERMISSION_CATEGORIES.SECURITY,
    scope: SCOPES.TENANT,
  },

  // System Settings
  SYSTEM_READ: {
    resource: RESOURCES.SYSTEM_SETTINGS,
    action: ACTIONS.READ,
    name: 'system:read',
    displayName: 'View System Settings',
    description: 'View system configuration',
    category: PERMISSION_CATEGORIES.SYSTEM,
    scope: SCOPES.GLOBAL,
  },
  SYSTEM_UPDATE: {
    resource: RESOURCES.SYSTEM_SETTINGS,
    action: ACTIONS.UPDATE,
    name: 'system:update',
    displayName: 'Update System Settings',
    description: 'Modify system configuration',
    category: PERMISSION_CATEGORIES.SYSTEM,
    scope: SCOPES.GLOBAL,
    isDangerous: true,
  },
} as const;

// ===== ROLE-PERMISSION MAPPINGS =====

export const DEFAULT_ROLE_PERMISSIONS = {
  // Super Admin has all permissions
  SUPER_ADMIN: Object.keys(DEFAULT_PERMISSIONS),

  // Tenant Admin has all except system-level
  TENANT_ADMIN: [
    'USER_READ',
    'USER_CREATE',
    'USER_UPDATE',
    'USER_DELETE',
    'USER_INVITE',
    'ORG_READ',
    'ORG_CREATE',
    'ORG_UPDATE',
    'ORG_DELETE',
    'ORG_SWITCH',
    'ROLE_READ',
    'ROLE_CREATE',
    'ROLE_UPDATE',
    'ROLE_DELETE',
    'ROLE_ASSIGN',
    'PERMISSION_READ',
    'PERMISSION_GRANT',
    'PERMISSION_REVOKE',
    'BILLING_READ',
    'BILLING_UPDATE',
    'AUDIT_READ',
    'AUDIT_EXPORT',
  ],

  // Manager can manage users and content
  ORGANIZATION_MANAGER: [
    'USER_READ',
    'USER_CREATE',
    'USER_UPDATE',
    'USER_INVITE',
    'ORG_READ',
    'ORG_UPDATE',
    'ORG_SWITCH',
    'ROLE_READ',
    'BILLING_READ',
    'AUDIT_READ',
  ],

  // Member has standard access
  MEMBER: ['USER_READ', 'ORG_READ', 'ORG_SWITCH'],

  // Viewer has read-only access
  VIEWER: ['USER_READ', 'ORG_READ'],
} as const;

// ===== HELPER TYPE =====

export type Resource = (typeof RESOURCES)[keyof typeof RESOURCES];
export type Action = (typeof ACTIONS)[keyof typeof ACTIONS];
export type Scope = (typeof SCOPES)[keyof typeof SCOPES];
export type PermissionCategory =
  (typeof PERMISSION_CATEGORIES)[keyof typeof PERMISSION_CATEGORIES];
export type DefaultRoleSlug = keyof typeof DEFAULT_ROLES;
