/**
 * Authentication Middleware
 *
 * Middleware for protecting API routes and validating authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { jwtService, AuthUser } from './jwt.service';
import { setCorsHeaders } from '../cors';
import { logger } from '@/lib/logger';

export interface AuthenticatedRequest extends NextRequest {
  user?: AuthUser;
  params?: { [key: string]: string };
}

export interface AuthContext {
  user: AuthUser;
  isAuthenticated: boolean;
  hasRole: (role: string) => boolean;
  hasOrganizationAccess: (organizationId: string) => Promise<boolean>;
  hasTenantAccess: (tenantId: string) => Promise<boolean>;
}

/**
 * Authentication middleware for API routes
 */
export function withAuth(
  handler: (
    request: AuthenticatedRequest,
    context: AuthContext
  ) => Promise<NextResponse>,
  options: {
    requiredRole?: string;
    requireOrganizationAccess?: boolean;
    requireTenantAccess?: boolean;
  } = {}
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    try {
      // Extract token from Authorization header or cookies
      const authHeader = request.headers.get('authorization');
      let token = jwtService.extractTokenFromHeader(authHeader);

      // Token extraction - debug logging removed

      // If no token in header, try to get from cookies
      if (!token) {
        const accessToken = request.cookies.get('access_token')?.value;
        if (accessToken) {
          token = accessToken;
          // Using cookie token - debug logging removed
        }
      }

      if (!token) {
        // No token found, returning 401
        const response = NextResponse.json(
          { success: false, error: 'Authentication required' },
          { status: 401 }
        );
        return setCorsHeaders(response, request);
      }

      // Get user from token
      const user = await jwtService.getUserFromToken(token);
      if (!user) {
        const response = NextResponse.json(
          { success: false, error: 'Invalid or expired token' },
          { status: 401 }
        );
        return setCorsHeaders(response, request);
      }

      // Check required role
      if (
        options.requiredRole &&
        !jwtService.hasRole(user.role, options.requiredRole)
      ) {
        const response = NextResponse.json(
          { success: false, error: 'Insufficient permissions' },
          { status: 403 }
        );
        return setCorsHeaders(response, request);
      }

      // Create authenticated request
      const authenticatedRequest = request as AuthenticatedRequest;
      authenticatedRequest.user = user;

      // Create auth context
      const authContext: AuthContext = {
        user,
        isAuthenticated: true,
        hasRole: (role: string) => jwtService.hasRole(user.role, role),
        hasOrganizationAccess: async (organizationId: string) => {
          return await jwtService.hasOrganizationAccess(
            user.id,
            organizationId
          );
        },
        hasTenantAccess: async (tenantId: string) => {
          return await jwtService.hasTenantAccess(user.id, tenantId);
        },
      };

      // Check organization access if required
      if (options.requireOrganizationAccess) {
        const organizationId = request.nextUrl.pathname.split('/')[3]; // Extract from URL
        if (
          organizationId &&
          !(await authContext.hasOrganizationAccess(organizationId))
        ) {
          const response = NextResponse.json(
            { success: false, error: 'Access denied to organization' },
            { status: 403 }
          );
          return setCorsHeaders(response, request);
        }
      }

      // Check tenant access if required
      if (options.requireTenantAccess) {
        const tenantId = request.nextUrl.pathname.split('/')[3]; // Extract from URL
        if (tenantId && !(await authContext.hasTenantAccess(tenantId))) {
          const response = NextResponse.json(
            { success: false, error: 'Access denied to tenant' },
            { status: 403 }
          );
          return setCorsHeaders(response, request);
        }
      }

      // Call the original handler with authenticated request
      return await handler(authenticatedRequest, authContext);
    } catch (error: unknown) {
      logger.error('Authentication middleware error:', error as Error);
      const response = NextResponse.json(
        { success: false, error: 'Authentication failed' },
        { status: 401 }
      );
      return setCorsHeaders(response, request);
    }
  };
}

/**
 * Optional authentication middleware (doesn't fail if no token)
 */
export function withOptionalAuth(
  handler: (
    request: AuthenticatedRequest,
    context: AuthContext | null
  ) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    try {
      const authHeader = request.headers.get('authorization');
      const token = jwtService.extractTokenFromHeader(authHeader);

      if (!token) {
        const authenticatedRequest = request as AuthenticatedRequest;
        return await handler(authenticatedRequest, null);
      }

      const user = await jwtService.getUserFromToken(token);
      if (!user) {
        const authenticatedRequest = request as AuthenticatedRequest;
        return await handler(authenticatedRequest, null);
      }

      const authenticatedRequest = request as AuthenticatedRequest;
      authenticatedRequest.user = user;

      const authContext: AuthContext = {
        user,
        isAuthenticated: true,
        hasRole: (role: string) => jwtService.hasRole(user.role, role),
        hasOrganizationAccess: async (organizationId: string) => {
          return await jwtService.hasOrganizationAccess(
            user.id,
            organizationId
          );
        },
        hasTenantAccess: async (tenantId: string) => {
          return await jwtService.hasTenantAccess(user.id, tenantId);
        },
      };

      return await handler(authenticatedRequest, authContext);
    } catch (error: unknown) {
      logger.error('Optional authentication middleware error:', error as Error);
      const authenticatedRequest = request as AuthenticatedRequest;
      return await handler(authenticatedRequest, null);
    }
  };
}

/**
 * Role-based access control decorator
 */
export function requireRole(role: string) {
  return function (
    target: unknown,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: unknown[]) {
      const request = args[0] as AuthenticatedRequest;
      const authContext = args[1] as AuthContext;

      if (!authContext || !authContext.hasRole(role)) {
        return NextResponse.json(
          { success: false, error: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      return originalMethod.apply(this, args);
    };

    return descriptor;
  };
}

/**
 * Organization access control decorator
 */
export function requireOrganizationAccess() {
  return function (
    target: unknown,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: unknown[]) {
      const request = args[0] as AuthenticatedRequest;
      const authContext = args[1] as AuthContext;

      if (!authContext) {
        return NextResponse.json(
          { success: false, error: 'Authentication required' },
          { status: 401 }
        );
      }

      const organizationId = request.nextUrl.pathname.split('/')[3];
      if (
        organizationId &&
        !(await authContext.hasOrganizationAccess(organizationId))
      ) {
        return NextResponse.json(
          { success: false, error: 'Access denied to organization' },
          { status: 403 }
        );
      }

      return originalMethod.apply(this, args);
    };

    return descriptor;
  };
}
