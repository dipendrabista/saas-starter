/**
 * RBAC Middleware
 * 
 * Protect API routes with permission checks
 */

import { NextRequest, NextResponse } from 'next/server';
import { PermissionChecker, hasPermission, isSuperAdmin } from './permission-checker';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { logger } from '@/lib/logger';
import { User } from '@prisma/client';

// ===== TYPES =====

export interface AuthContext {
  user: {
    id: string;
    email: string;
    name?: string;
    role: string;
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
    isActive: boolean;
  };
  permissions?: string[];
}

export interface RequirePermissionOptions {
  resource: string;
  action: string;
  context?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
  };
  errorMessage?: string;
  logAccess?: boolean;
}

// ===== MIDDLEWARE FUNCTIONS =====

/**
 * Require user to have specific permission
 */
export function requirePermission(options: RequirePermissionOptions) {
  return async (
    request: NextRequest,
    context: { user: User }
  ): Promise<NextResponse | { user: User }> => {
    try {
      const { user } = context;

      if (!user) {
        return NextResponse.json(
          { error: 'Unauthorized - No user context' },
          { status: 401 }
        );
      }

      // Check permission
      const result = await PermissionChecker.checkPermission(
        user.id,
        options.resource,
        options.action,
        {
          tenantId: options.context?.tenantId || user.tenantId,
          organizationId: options.context?.organizationId || user.organizationId,
          projectId: options.context?.projectId || user.projectId,
        }
      );

      if (!result.allowed) {
        // Log unauthorized access attempt
        if (options.logAccess) {
          const auditContext = createAuditContextFromHeaders(request, user);
          await audit.logAuthorization(
            auditContext,
            'permission.check.denied',
            {
              userId: user.id,
              resource: options.resource,
              action: options.action,
              reason: result.reason,
              success: false,
              severity: 'MEDIUM',
            }
          );
        }

        return NextResponse.json(
          {
            error:
              options.errorMessage ||
              `Access denied: Missing permission ${options.resource}:${options.action}`,
            details: result.reason,
          },
          { status: 403 }
        );
      }

      // Log successful access
      if (options.logAccess) {
        const auditContext = createAuditContextFromHeaders(request, user);
        await audit.logAuthorization(
          auditContext,
          'permission.check.granted',
          {
            userId: user.id,
            resource: options.resource,
            action: options.action,
            source: result.source,
            success: true,
          }
        );
      }

      // Permission granted, continue
      return { user };
    } catch (error) {
      logger.error('Error in requirePermission middleware:', error as Error);
      return NextResponse.json(
        { error: 'Error checking permissions' },
        { status: 500 }
      );
    }
  };
}

/**
 * Require user to have any of the specified permissions
 */
export function requireAnyPermission(
  permissions: Array<{ resource: string; action: string }>,
  options?: {
    errorMessage?: string;
    logAccess?: boolean;
  }
) {
  return async (
    request: NextRequest,
    context: { user: User }
  ): Promise<NextResponse | { user: User }> => {
    try {
      const { user } = context;

      if (!user) {
        return NextResponse.json(
          { error: 'Unauthorized - No user context' },
          { status: 401 }
        );
      }

      // Check each permission
      for (const perm of permissions) {
        const result = await PermissionChecker.checkPermission(
          user.id,
          perm.resource,
          perm.action,
          {
            tenantId: user.tenantId,
            organizationId: user.organizationId,
            projectId: user.projectId,
          }
        );

        if (result.allowed) {
          // Log successful access
          if (options?.logAccess) {
            const auditContext = createAuditContextFromHeaders(request, user);
            await audit.logAuthorization(
              auditContext,
              'permission.check.granted',
              {
                userId: user.id,
                resource: perm.resource,
                action: perm.action,
                source: result.source,
                success: true,
              }
            );
          }

          return { user };
        }
      }

      // None of the permissions matched
      if (options?.logAccess) {
        const auditContext = createAuditContextFromHeaders(request, user);
        await audit.logAuthorization(
          auditContext,
          'permission.check.denied',
          {
            userId: user.id,
            permissions: permissions.map((p) => `${p.resource}:${p.action}`),
            success: false,
            severity: 'MEDIUM',
          }
        );
      }

      return NextResponse.json(
        {
          error:
            options?.errorMessage ||
            'Access denied: Missing required permissions',
        },
        { status: 403 }
      );
    } catch (error) {
      logger.error('Error in requireAnyPermission middleware:', error as Error);
      return NextResponse.json(
        { error: 'Error checking permissions' },
        { status: 500 }
      );
    }
  };
}

/**
 * Require user to have all of the specified permissions
 */
export function requireAllPermissions(
  permissions: Array<{ resource: string; action: string }>,
  options?: {
    errorMessage?: string;
    logAccess?: boolean;
  }
) {
  return async (
    request: NextRequest,
    context: { user: User }
  ): Promise<NextResponse | { user: User }> => {
    try {
      const { user } = context;

      if (!user) {
        return NextResponse.json(
          { error: 'Unauthorized - No user context' },
          { status: 401 }
        );
      }

      const missingPermissions = [];

      // Check each permission
      for (const perm of permissions) {
        const result = await PermissionChecker.checkPermission(
          user.id,
          perm.resource,
          perm.action,
          {
            tenantId: user.tenantId,
            organizationId: user.organizationId,
            projectId: user.projectId,
          }
        );

        if (!result.allowed) {
          missingPermissions.push(`${perm.resource}:${perm.action}`);
        }
      }

      if (missingPermissions.length > 0) {
        // Log unauthorized access
        if (options?.logAccess) {
          const auditContext = createAuditContextFromHeaders(request, user);
          await audit.logAuthorization(
            auditContext,
            'permission.check.denied',
            {
              userId: user.id,
              missingPermissions,
              success: false,
              severity: 'MEDIUM',
            }
          );
        }

        return NextResponse.json(
          {
            error:
              options?.errorMessage ||
              'Access denied: Missing required permissions',
            missingPermissions,
          },
          { status: 403 }
        );
      }

      // All permissions granted
      if (options?.logAccess) {
        const auditContext = createAuditContextFromHeaders(request, user);
        await audit.logAuthorization(
          auditContext,
          'permission.check.granted',
          {
            userId: user.id,
            permissions: permissions.map((p) => `${p.resource}:${p.action}`),
            success: true,
          }
        );
      }

      return { user };
    } catch (error) {
      logger.error('Error in requireAllPermissions middleware:', error as Error);
      return NextResponse.json(
        { error: 'Error checking permissions' },
        { status: 500 }
      );
    }
  };
}

/**
 * Require user to be Super Admin
 */
export function requireSuperAdmin(options?: {
  errorMessage?: string;
  logAccess?: boolean;
}) {
  return async (
    request: NextRequest,
    context: { user: User }
  ): Promise<NextResponse | { user: User }> => {
    try {
      const { user } = context;

      if (!user) {
        return NextResponse.json(
          { error: 'Unauthorized - No user context' },
          { status: 401 }
        );
      }

      const isSuperAdm = await isSuperAdmin(user.id);

      if (!isSuperAdm) {
        // Log unauthorized access
        if (options?.logAccess) {
          const auditContext = createAuditContextFromHeaders(request, user);
          await audit.logAuthorization(
            auditContext,
            'super_admin.access.denied',
            {
              userId: user.id,
              userRole: user.role,
              success: false,
              severity: 'HIGH',
            }
          );
        }

        return NextResponse.json(
          {
            error:
              options?.errorMessage ||
              'Access denied: Super Admin access required',
          },
          { status: 403 }
        );
      }

      // Log successful access
      if (options?.logAccess) {
        const auditContext = createAuditContextFromHeaders(request, user);
        await audit.logAuthorization(
          auditContext,
          'super_admin.access.granted',
          {
            userId: user.id,
            success: true,
          }
        );
      }

      return { user };
    } catch (error) {
      logger.error('Error in requireSuperAdmin middleware:', error as Error);
      return NextResponse.json(
        { error: 'Error checking super admin status' },
        { status: 500 }
      );
    }
  };
}

/**
 * Require user to have specific role
 */
export function requireRole(
  roleSlug: string,
  options?: {
    context?: {
      tenantId?: string;
      organizationId?: string;
      projectId?: string;
    };
    errorMessage?: string;
    logAccess?: boolean;
  }
) {
  return async (
    request: NextRequest,
    context: { user: User }
  ): Promise<NextResponse | { user: User }> => {
    try {
      const { user } = context;

      if (!user) {
        return NextResponse.json(
          { error: 'Unauthorized - No user context' },
          { status: 401 }
        );
      }

      // Get user roles
      const userRoles = await PermissionChecker.getUserRoles(user.id, {
        tenantId: options?.context?.tenantId || user.tenantId,
        organizationId:
          options?.context?.organizationId || user.organizationId,
        projectId: options?.context?.projectId || user.projectId,
      });

      const hasRole = userRoles.roles.some((r) => r.slug === roleSlug);

      if (!hasRole) {
        // Log unauthorized access
        if (options?.logAccess) {
          const auditContext = createAuditContextFromHeaders(request, user);
          await audit.logAuthorization(
            auditContext,
            'role.check.denied',
            {
              userId: user.id,
              requiredRole: roleSlug,
              userRoles: userRoles.roles.map((r) => r.slug),
              success: false,
              severity: 'MEDIUM',
            }
          );
        }

        return NextResponse.json(
          {
            error:
              options?.errorMessage ||
              `Access denied: Role '${roleSlug}' required`,
          },
          { status: 403 }
        );
      }

      // Log successful access
      if (options?.logAccess) {
        const auditContext = createAuditContextFromHeaders(request, user);
        await audit.logAuthorization(
          auditContext,
          'role.check.granted',
          {
            userId: user.id,
            role: roleSlug,
            success: true,
          }
        );
      }

      return { user };
    } catch (error) {
      logger.error('Error in requireRole middleware:', error as Error);
      return NextResponse.json(
        { error: 'Error checking role' },
        { status: 500 }
      );
    }
  };
}

/**
 * Require user to own the resource (tenant isolation)
 */
export function requireResourceOwnership(
  resourceType: 'tenant' | 'organization' | 'project',
  options?: {
    errorMessage?: string;
    logAccess?: boolean;
  }
) {
  return async (
    request: NextRequest,
    context: { user: User; params?: unknown}
  ): Promise<NextResponse | { user: User; params?: unknown}> => {
    try {
      const { user, params } = context;

      if (!user) {
        return NextResponse.json(
          { error: 'Unauthorized - No user context' },
          { status: 401 }
        );
      }

      // Get resource ID from params or query
      const resourceId =
        params?.[`${resourceType}Id`] ||
        new URL(request.url).searchParams.get(`${resourceType}Id`);

      if (!resourceId) {
        return NextResponse.json(
          { error: `Missing ${resourceType}Id` },
          { status: 400 }
        );
      }

      // Check ownership
      const userResourceId =
        resourceType === 'tenant'
          ? user.tenantId
          : resourceType === 'organization'
          ? user.organizationId
          : user.projectId;

      if (userResourceId !== resourceId) {
        // Log unauthorized access
        if (options?.logAccess) {
          const auditContext = createAuditContextFromHeaders(request, user);
          await audit.logAuthorization(
            auditContext,
            'resource.ownership.denied',
            {
              userId: user.id,
              resourceType,
              resourceId,
              userResourceId,
              success: false,
              severity: 'HIGH',
            }
          );
        }

        return NextResponse.json(
          {
            error:
              options?.errorMessage ||
              `Access denied: You do not own this ${resourceType}`,
          },
          { status: 403 }
        );
      }

      // Log successful access
      if (options?.logAccess) {
        const auditContext = createAuditContextFromHeaders(request, user);
        await audit.logAuthorization(
          auditContext,
          'resource.ownership.granted',
          {
            userId: user.id,
            resourceType,
            resourceId,
            success: true,
          }
        );
      }

      return { user, params };
    } catch (error) {
      logger.error('Error in requireResourceOwnership middleware:', error as Error);
      return NextResponse.json(
        { error: 'Error checking resource ownership' },
        { status: 500 }
      );
    }
  };
}

// ===== HELPER: Compose multiple middleware =====

/**
 * Compose multiple middleware functions
 */
export function composeMiddleware(
  ...middlewares: Array<
    (
      request: NextRequest,
      context: any
    ) => Promise<NextResponse | any>
  >
) {
  return async (
    request: NextRequest,
    context: any
  ): Promise<NextResponse | any> => {
    let currentContext = context;

    for (const middleware of middlewares) {
      const result = await middleware(request, currentContext);

      // If middleware returns NextResponse, stop and return it
      if (result instanceof NextResponse) {
        return result;
      }

      // Otherwise, update context with result
      currentContext = { ...currentContext, ...result };
    }

    return currentContext;
  };
}

// ===== EXPORT CONVENIENCE FUNCTIONS =====

export const permissions = {
  require: requirePermission,
  requireAny: requireAnyPermission,
  requireAll: requireAllPermissions,
};

export const roles = {
  require: requireRole,
  requireSuperAdmin,
};

export const resources = {
  requireOwnership: requireResourceOwnership,
};

