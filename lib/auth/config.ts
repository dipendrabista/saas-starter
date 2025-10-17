/**
 * Authentication Configuration
 *
 * Configuration settings for the authentication system.
 * Copy this file to your new project and customize as needed.
 */

import type { AuthConfig, ProjectTemplate } from './types';

// Default authentication configuration
export const AUTH_CONFIG: AuthConfig = {
  jwt: {
    secret: process.env.NEXTAUTH_SECRET || 'your-secret-key',
    expiresIn: '7d',
    refreshExpiresIn: '30d',
  },
  bcrypt: {
    rounds: 12,
  },
  email: {
    from: process.env.EMAIL_FROM || 'noreply@yourapp.com',
    verificationUrl:
      process.env.EMAIL_VERIFICATION_URL ||
      'http://localhost:3000/verify-email',
    resetPasswordUrl:
      process.env.EMAIL_RESET_PASSWORD_URL ||
      'http://localhost:3000/reset-password',
  },
  project: {
    defaultTemplate: 'saas',
    allowCustomTemplates: true,
  },
  security: {
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
    requireStrongPasswords: true,
  },
};

// Default project templates
export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'saas',
    name: 'SaaS Application',
    description:
      'Complete SaaS application with user management, billing, and analytics',
    category: 'saas',
    settings: {
      allowSelfRegistration: true,
      requireEmailVerification: true,
      defaultRole: 'user',
      maxUsers: 1000,
      features: ['user_management', 'billing', 'analytics', 'api_access'],
      branding: {
        primaryColor: '#3B82F6',
        secondaryColor: '#1E40AF',
      },
    },
    roles: [
      {
        name: 'Super Admin',
        slug: 'super_admin',
        description: 'Full system access',
        isSystem: true,
        permissions: ['*:*'],
      },
      {
        name: 'Admin',
        slug: 'admin',
        description: 'Administrative access',
        isSystem: false,
        permissions: [
          'user:create',
          'user:read',
          'user:update',
          'user:delete',
          'project:read',
          'project:update',
          'billing:read',
          'billing:update',
          'analytics:read',
        ],
      },
      {
        name: 'Manager',
        slug: 'manager',
        description: 'Management access',
        isSystem: false,
        permissions: [
          'user:read',
          'user:update',
          'project:read',
          'billing:read',
          'analytics:read',
        ],
      },
      {
        name: 'User',
        slug: 'user',
        description: 'Standard user access',
        isSystem: false,
        permissions: ['user:read', 'project:read', 'billing:read'],
      },
    ],
    permissions: [
      {
        name: 'Create Users',
        resource: 'user',
        action: 'create',
        description: 'Create new users',
        isSystem: false,
      },
      {
        name: 'Read Users',
        resource: 'user',
        action: 'read',
        description: 'View user information',
        isSystem: false,
      },
      {
        name: 'Update Users',
        resource: 'user',
        action: 'update',
        description: 'Modify user information',
        isSystem: false,
      },
      {
        name: 'Delete Users',
        resource: 'user',
        action: 'delete',
        description: 'Remove users',
        isSystem: false,
      },
      {
        name: 'Read Project',
        resource: 'project',
        action: 'read',
        description: 'View project information',
        isSystem: false,
      },
      {
        name: 'Update Project',
        resource: 'project',
        action: 'update',
        description: 'Modify project settings',
        isSystem: false,
      },
      {
        name: 'Read Billing',
        resource: 'billing',
        action: 'read',
        description: 'View billing information',
        isSystem: false,
      },
      {
        name: 'Update Billing',
        resource: 'billing',
        action: 'update',
        description: 'Modify billing settings',
        isSystem: false,
      },
      {
        name: 'Read Analytics',
        resource: 'analytics',
        action: 'read',
        description: 'View analytics data',
        isSystem: false,
      },
    ],
  },
  {
    id: 'ecommerce',
    name: 'E-commerce Platform',
    description:
      'E-commerce platform with product management, orders, and payments',
    category: 'ecommerce',
    settings: {
      allowSelfRegistration: true,
      requireEmailVerification: true,
      defaultRole: 'customer',
      maxUsers: 5000,
      features: [
        'product_management',
        'order_management',
        'payment_processing',
        'inventory',
      ],
      branding: {
        primaryColor: '#10B981',
        secondaryColor: '#059669',
      },
    },
    roles: [
      {
        name: 'Store Owner',
        slug: 'store_owner',
        description: 'Full store management access',
        isSystem: true,
        permissions: ['*:*'],
      },
      {
        name: 'Store Manager',
        slug: 'store_manager',
        description: 'Store management access',
        isSystem: false,
        permissions: [
          'product:create',
          'product:read',
          'product:update',
          'product:delete',
          'order:read',
          'order:update',
          'customer:read',
          'inventory:read',
          'inventory:update',
        ],
      },
      {
        name: 'Staff',
        slug: 'staff',
        description: 'Staff access',
        isSystem: false,
        permissions: [
          'product:read',
          'order:read',
          'order:update',
          'customer:read',
          'inventory:read',
        ],
      },
      {
        name: 'Customer',
        slug: 'customer',
        description: 'Customer access',
        isSystem: false,
        permissions: [
          'product:read',
          'order:create',
          'order:read',
          'profile:read',
          'profile:update',
        ],
      },
    ],
    permissions: [
      {
        name: 'Manage Products',
        resource: 'product',
        action: 'create',
        description: 'Create and manage products',
        isSystem: false,
      },
      {
        name: 'View Products',
        resource: 'product',
        action: 'read',
        description: 'View product information',
        isSystem: false,
      },
      {
        name: 'Update Products',
        resource: 'product',
        action: 'update',
        description: 'Modify product information',
        isSystem: false,
      },
      {
        name: 'Delete Products',
        resource: 'product',
        action: 'delete',
        description: 'Remove products',
        isSystem: false,
      },
      {
        name: 'Create Orders',
        resource: 'order',
        action: 'create',
        description: 'Create new orders',
        isSystem: false,
      },
      {
        name: 'View Orders',
        resource: 'order',
        action: 'read',
        description: 'View order information',
        isSystem: false,
      },
      {
        name: 'Update Orders',
        resource: 'order',
        action: 'update',
        description: 'Modify order status',
        isSystem: false,
      },
      {
        name: 'View Customers',
        resource: 'customer',
        action: 'read',
        description: 'View customer information',
        isSystem: false,
      },
      {
        name: 'Manage Inventory',
        resource: 'inventory',
        action: 'read',
        description: 'View inventory levels',
        isSystem: false,
      },
      {
        name: 'Update Inventory',
        resource: 'inventory',
        action: 'update',
        description: 'Update inventory levels',
        isSystem: false,
      },
    ],
  },
  {
    id: 'crm',
    name: 'CRM System',
    description:
      'Customer relationship management system with leads, contacts, and sales',
    category: 'crm',
    settings: {
      allowSelfRegistration: false,
      requireEmailVerification: true,
      defaultRole: 'sales_rep',
      maxUsers: 100,
      features: [
        'lead_management',
        'contact_management',
        'sales_tracking',
        'reporting',
      ],
      branding: {
        primaryColor: '#8B5CF6',
        secondaryColor: '#7C3AED',
      },
    },
    roles: [
      {
        name: 'Sales Director',
        slug: 'sales_director',
        description: 'Full sales management access',
        isSystem: true,
        permissions: ['*:*'],
      },
      {
        name: 'Sales Manager',
        slug: 'sales_manager',
        description: 'Sales team management',
        isSystem: false,
        permissions: [
          'lead:create',
          'lead:read',
          'lead:update',
          'lead:delete',
          'contact:create',
          'contact:read',
          'contact:update',
          'contact:delete',
          'deal:read',
          'deal:update',
          'report:read',
        ],
      },
      {
        name: 'Sales Rep',
        slug: 'sales_rep',
        description: 'Sales representative access',
        isSystem: false,
        permissions: [
          'lead:create',
          'lead:read',
          'lead:update',
          'contact:create',
          'contact:read',
          'contact:update',
          'deal:create',
          'deal:read',
          'deal:update',
        ],
      },
    ],
    permissions: [
      {
        name: 'Manage Leads',
        resource: 'lead',
        action: 'create',
        description: 'Create and manage leads',
        isSystem: false,
      },
      {
        name: 'View Leads',
        resource: 'lead',
        action: 'read',
        description: 'View lead information',
        isSystem: false,
      },
      {
        name: 'Update Leads',
        resource: 'lead',
        action: 'update',
        description: 'Modify lead information',
        isSystem: false,
      },
      {
        name: 'Delete Leads',
        resource: 'lead',
        action: 'delete',
        description: 'Remove leads',
        isSystem: false,
      },
      {
        name: 'Manage Contacts',
        resource: 'contact',
        action: 'create',
        description: 'Create and manage contacts',
        isSystem: false,
      },
      {
        name: 'View Contacts',
        resource: 'contact',
        action: 'read',
        description: 'View contact information',
        isSystem: false,
      },
      {
        name: 'Update Contacts',
        resource: 'contact',
        action: 'update',
        description: 'Modify contact information',
        isSystem: false,
      },
      {
        name: 'Delete Contacts',
        resource: 'contact',
        action: 'delete',
        description: 'Remove contacts',
        isSystem: false,
      },
      {
        name: 'Manage Deals',
        resource: 'deal',
        action: 'create',
        description: 'Create and manage deals',
        isSystem: false,
      },
      {
        name: 'View Deals',
        resource: 'deal',
        action: 'read',
        description: 'View deal information',
        isSystem: false,
      },
      {
        name: 'Update Deals',
        resource: 'deal',
        action: 'update',
        description: 'Modify deal information',
        isSystem: false,
      },
      {
        name: 'View Reports',
        resource: 'report',
        action: 'read',
        description: 'View sales reports',
        isSystem: false,
      },
    ],
  },
];

// System permissions (available in all projects)
export const SYSTEM_PERMISSIONS = [
  {
    name: 'All Permissions',
    resource: '*',
    action: '*',
    description: 'Full system access',
    isSystem: true,
  },
  {
    name: 'View Profile',
    resource: 'profile',
    action: 'read',
    description: 'View own profile',
    isSystem: true,
  },
  {
    name: 'Update Profile',
    resource: 'profile',
    action: 'update',
    description: 'Update own profile',
    isSystem: true,
  },
  {
    name: 'Change Password',
    resource: 'profile',
    action: 'change_password',
    description: 'Change own password',
    isSystem: true,
  },
];

// System roles (available in all projects)
export const SYSTEM_ROLES = [
  {
    name: 'Super Admin',
    slug: 'super_admin',
    description: 'Full system access',
    isSystem: true,
    permissions: ['*:*'],
  },
  {
    name: 'Project Admin',
    slug: 'project_admin',
    description: 'Project administration access',
    isSystem: true,
    permissions: [
      'user:create',
      'user:read',
      'user:update',
      'user:delete',
      'role:create',
      'role:read',
      'role:update',
      'role:delete',
      'permission:read',
      'project:read',
      'project:update',
    ],
  },
];

// Password validation rules
export const PASSWORD_RULES = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  specialChars: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

// Email validation regex
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Slug validation regex
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Resource and action constants
export const RESOURCES = {
  USER: 'user',
  PROJECT: 'project',
  ORGANIZATION: 'organization',
  ROLE: 'role',
  PERMISSION: 'permission',
  BILLING: 'billing',
  ANALYTICS: 'analytics',
  PROFILE: 'profile',
  API_KEY: 'api_key',
  AUDIT_LOG: 'audit_log',
  NOTIFICATION: 'notification',
} as const;

export const ACTIONS = {
  CREATE: 'create',
  READ: 'read',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  EXPORT: 'export',
  IMPORT: 'import',
  APPROVE: 'approve',
  REJECT: 'reject',
  ASSIGN: 'assign',
  UNASSIGN: 'unassign',
  CHANGE_PASSWORD: 'change_password',
  RESET_PASSWORD: 'reset_password',
  VERIFY_EMAIL: 'verify_email',
} as const;

export type Resource = (typeof RESOURCES)[keyof typeof RESOURCES];
export type Action = (typeof ACTIONS)[keyof typeof ACTIONS];

// Additional exports for service compatibility
export const PASSWORD_RULES = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  specialChars: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// System roles and permissions
export const SYSTEM_ROLES = {
  SUPER_ADMIN: 'super_admin',
  TENANT_ADMIN: 'admin',
  USER: 'user',
  GUEST: 'guest',
};

export const SYSTEM_PERMISSIONS = {
  ALL: '*:*',
  USER_CREATE: 'user:create',
  USER_READ: 'user:read',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',
  PROJECT_CREATE: 'project:create',
  PROJECT_READ: 'project:read',
  PROJECT_UPDATE: 'project:update',
  PROJECT_DELETE: 'project:delete',
};
