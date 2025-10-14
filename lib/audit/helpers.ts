/**
 * Audit Helper Functions
 *
 * Utilities for creating audit contexts and logging common events
 */

import { NextRequest } from 'next/server';
import { AuditContext } from './types';

/**
 * Create audit context from Next.js request
 */
export function createAuditContextFromRequest(
  request: NextRequest,
  user?: {
    id: string;
    name?: string;
    email?: string;
    role?: string;
    tenantId?: string;
  }
): AuditContext {
  return {
    userId: user?.id || 'anonymous',
    userName: user?.name || 'Anonymous User',
    userEmail: user?.email,
    userRole: user?.role,
    ipAddress:
      request.headers.get('x-forwarded-for') || request.ip || '127.0.0.1',
    userAgent: request.headers.get('user-agent') || 'Unknown',
    sessionId: request.headers.get('x-session-id') || undefined,
    tenantId: user?.tenantId,
  };
}

/**
 * Create audit context from user session
 */
export function createAuditContext(
  user: {
    id: string;
    name?: string;
    email?: string;
    role?: string;
    tenantId?: string;
  },
  requestInfo?: {
    ipAddress?: string;
    userAgent?: string;
    sessionId?: string;
  }
): AuditContext {
  return {
    userId: user.id,
    userName: user.name || 'User',
    userEmail: user.email,
    userRole: user.role,
    ipAddress: requestInfo?.ipAddress || '127.0.0.1',
    userAgent: requestInfo?.userAgent || 'Unknown',
    sessionId: requestInfo?.sessionId,
    tenantId: user.tenantId,
  };
}

/**
 * Extract user info from JWT token
 */
export function getUserFromToken(token: string): {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  tenantId?: string;
} | null {
  try {
    // Decode JWT token
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      id: payload.sub || payload.userId,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      tenantId: payload.tenantId,
    };
  } catch (error) {
    return null;
  }
}

/**
 * Common audit log functions
 */
export const auditHelpers = {
  /**
   * Log user login
   */
  logLogin: async (
    context: AuditContext,
    method: 'email' | 'google' | 'github' | '2fa',
    success: boolean
  ) => {
    const { audit } = await import('./index');
    await audit.logAuth(context, success ? 'user.login' : 'user.login_failed', {
      method,
      success,
      timestamp: new Date().toISOString(),
    });
  },

  /**
   * Log user logout
   */
  logLogout: async (context: AuditContext) => {
    const { audit } = await import('./index');
    await audit.logAuth(context, 'user.logout', {
      timestamp: new Date().toISOString(),
    });
  },

  /**
   * Log user creation
   */
  logUserCreated: async (
    context: AuditContext,
    targetUser: { id: string; name: string; email: string; role?: string }
  ) => {
    const { audit } = await import('./index');
    await audit.logDataModification(context, 'user.created', {
      targetId: targetUser.id,
      targetName: targetUser.name,
      targetEmail: targetUser.email,
      targetRole: targetUser.role,
    });
  },

  /**
   * Log user update
   */
  logUserUpdated: async (
    context: AuditContext,
    targetUserId: string,
    changes: Record<string, any>,
    previousValues?: Record<string, any>
  ) => {
    const { audit } = await import('./index');
    await audit.logDataModification(context, 'user.updated', {
      targetId: targetUserId,
      changes,
      previousValues,
    });
  },

  /**
   * Log user deletion
   */
  logUserDeleted: async (
    context: AuditContext,
    targetUser: { id: string; name: string; email: string }
  ) => {
    const { audit } = await import('./index');
    await audit.logDataModification(context, 'user.deleted', {
      targetId: targetUser.id,
      targetName: targetUser.name,
      targetEmail: targetUser.email,
    });
  },

  /**
   * Log permission check
   */
  logPermissionCheck: async (
    context: AuditContext,
    permission: string,
    granted: boolean
  ) => {
    const { audit } = await import('./index');
    await audit.logAuthorization(context, 'permission.checked', {
      permission,
      granted,
    });
  },

  /**
   * Log data export
   */
  logDataExport: async (
    context: AuditContext,
    resource: string,
    count: number,
    format: 'CSV' | 'JSON' | 'PDF'
  ) => {
    const { audit } = await import('./index');
    await audit.logDataAccess(context, 'data.exported', {
      resource,
      count,
      format,
      timestamp: new Date().toISOString(),
    });
  },

  /**
   * Log bulk action
   */
  logBulkAction: async (
    context: AuditContext,
    action: 'delete' | 'update' | 'export',
    resource: string,
    count: number,
    ids: string[]
  ) => {
    const { audit } = await import('./index');
    await audit.logDataModification(context, `${resource}.bulk_${action}`, {
      action,
      resource,
      count,
      ids: ids.slice(0, 10), // Only log first 10 IDs
      totalCount: ids.length,
    });
  },
};
