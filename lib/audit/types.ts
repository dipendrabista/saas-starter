/**
 * Audit Event Types and Schemas
 * 
 * Comprehensive type definitions for audit logging system
 */

export interface AuditEvent {
  id?: string;
  action: string;
  resource: string;
  resourceId?: string;
  actor: {
    id: string;
    name: string;
    email: string;
    role: string;
    tenantId?: string;
  };
  target?: {
    id: string;
    name: string;
    type: string;
  };
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
  tenantId?: string;
  projectId?: string;
  organizationId?: string;
}

export interface AuditContext {
  userId: string;
  userEmail: string;
  userName: string;
  userRole: string;
  tenantId?: string;
  projectId?: string;
  organizationId?: string;
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
}

export interface AuditEventData {
  action: string;
  resource: string;
  resourceId?: string;
  target?: {
    id: string;
    name: string;
    type: string;
  };
  metadata?: Record<string, any>;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  category?: string;
}

// Predefined audit event types
export const AUDIT_EVENTS = {
  // Authentication Events
  AUTH: {
    LOGIN: 'auth.login',
    LOGOUT: 'auth.logout',
    LOGIN_FAILED: 'auth.login_failed',
    PASSWORD_RESET_REQUEST: 'auth.password_reset_request',
    PASSWORD_RESET_COMPLETE: 'auth.password_reset_complete',
    ACCOUNT_LOCKED: 'auth.account_locked',
    ACCOUNT_UNLOCKED: 'auth.account_unlocked',
    TWO_FACTOR_ENABLED: 'auth.two_factor_enabled',
    TWO_FACTOR_DISABLED: 'auth.two_factor_disabled',
  },

  // User Management Events
  USER: {
    CREATED: 'user.created',
    UPDATED: 'user.updated',
    DELETED: 'user.deleted',
    ACTIVATED: 'user.activated',
    DEACTIVATED: 'user.deactivated',
    ROLE_ASSIGNED: 'user.role_assigned',
    ROLE_REMOVED: 'user.role_removed',
    PERMISSION_GRANTED: 'user.permission_granted',
    PERMISSION_REVOKED: 'user.permission_revoked',
    PROFILE_UPDATED: 'user.profile_updated',
    PASSWORD_CHANGED: 'user.password_changed',
    EMAIL_VERIFIED: 'user.email_verified',
    INVITED: 'user.invited',
    INVITATION_ACCEPTED: 'user.invitation_accepted',
  },

  // Tenant Management Events
  TENANT: {
    CREATED: 'tenant.created',
    UPDATED: 'tenant.updated',
    DELETED: 'tenant.deleted',
    ACTIVATED: 'tenant.activated',
    DEACTIVATED: 'tenant.deactivated',
    SETTINGS_UPDATED: 'tenant.settings_updated',
    DOMAIN_UPDATED: 'tenant.domain_updated',
    SUBSCRIPTION_CHANGED: 'tenant.subscription_changed',
    BILLING_UPDATED: 'tenant.billing_updated',
  },

  // Role Management Events
  ROLE: {
    CREATED: 'role.created',
    UPDATED: 'role.updated',
    DELETED: 'role.deleted',
    PERMISSION_ADDED: 'role.permission_added',
    PERMISSION_REMOVED: 'role.permission_removed',
  },

  // Permission Management Events
  PERMISSION: {
    CREATED: 'permission.created',
    UPDATED: 'permission.updated',
    DELETED: 'permission.deleted',
  },

  // File Management Events
  FILE: {
    UPLOADED: 'file.uploaded',
    DOWNLOADED: 'file.downloaded',
    DELETED: 'file.deleted',
    SHARED: 'file.shared',
    ACCESS_REVOKED: 'file.access_revoked',
    RENAMED: 'file.renamed',
    MOVED: 'file.moved',
  },

  // Subscription & Billing Events
  BILLING: {
    SUBSCRIPTION_CREATED: 'billing.subscription_created',
    SUBSCRIPTION_UPDATED: 'billing.subscription_updated',
    SUBSCRIPTION_CANCELLED: 'billing.subscription_cancelled',
    PAYMENT_SUCCESSFUL: 'billing.payment_successful',
    PAYMENT_FAILED: 'billing.payment_failed',
    INVOICE_GENERATED: 'billing.invoice_generated',
    REFUND_PROCESSED: 'billing.refund_processed',
  },

  // System Events
  SYSTEM: {
    CONFIGURATION_CHANGED: 'system.configuration_changed',
    MAINTENANCE_MODE_ENABLED: 'system.maintenance_mode_enabled',
    MAINTENANCE_MODE_DISABLED: 'system.maintenance_mode_disabled',
    BACKUP_CREATED: 'system.backup_created',
    BACKUP_RESTORED: 'system.backup_restored',
    SECURITY_ALERT: 'system.security_alert',
    PERFORMANCE_ALERT: 'system.performance_alert',
  },

  // API Events
  API: {
    RATE_LIMIT_EXCEEDED: 'api.rate_limit_exceeded',
    UNAUTHORIZED_ACCESS: 'api.unauthorized_access',
    INVALID_REQUEST: 'api.invalid_request',
    INTERNAL_ERROR: 'api.internal_error',
  },

  // Data Events
  DATA: {
    EXPORTED: 'data.exported',
    IMPORTED: 'data.imported',
    BACKED_UP: 'data.backed_up',
    RESTORED: 'data.restored',
    ANONYMIZED: 'data.anonymized',
    DELETED: 'data.deleted',
  },
} as const;

// Audit event severity levels
export const AUDIT_SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
} as const;

// Audit event categories
export const AUDIT_CATEGORIES = {
  AUTHENTICATION: 'authentication',
  AUTHORIZATION: 'authorization',
  DATA_ACCESS: 'data_access',
  DATA_MODIFICATION: 'data_modification',
  SYSTEM_ADMINISTRATION: 'system_administration',
  BILLING: 'billing',
  SECURITY: 'security',
  COMPLIANCE: 'compliance',
} as const;

// Resource types for audit events
export const AUDIT_RESOURCES = {
  USER: 'user',
  TENANT: 'tenant',
  ROLE: 'role',
  PERMISSION: 'permission',
  FILE: 'file',
  SUBSCRIPTION: 'subscription',
  BILLING: 'billing',
  SYSTEM: 'system',
  API: 'api',
  SESSION: 'session',
  PROJECT: 'project',
  ORGANIZATION: 'organization',
} as const;
