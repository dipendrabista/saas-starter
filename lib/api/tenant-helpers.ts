/**
 * Tenant-Aware API Helpers
 *
 * Utility functions for ensuring proper tenant isolation in API routes.
 * These helpers should be used in all API routes to prevent data leakage.
 */

import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

export interface TenantContext {
  tenantId: string;
  userId: string;
  userRole: string;
  isAdmin: boolean;
}

/**
 * Extract tenant context from request headers
 * This should be called at the beginning of every API route
 */
export function getTenantContext(request: NextRequest): TenantContext | null {
  const tenantId = request.headers.get('x-tenant-id');
  const userId = request.headers.get('x-user-id');
  const userRole = request.headers.get('x-user-role') || 'member';
  const isAdmin = request.headers.get('x-is-admin') === 'true';

  if (!tenantId || !userId) {
    return null;
  }

  return {
    tenantId,
    userId,
    userRole,
    isAdmin,
  };
}

/**
 * Validate tenant context and return error response if invalid
 */
export function validateTenantContext(
  request: NextRequest
): TenantContext | NextResponse {
  const context = getTenantContext(request);

  if (!context) {
    return NextResponse.json(
      {
        success: false,
        error: 'Tenant context required',
        message: 'This request requires valid tenant context',
      },
      { status: 400 }
    );
  }

  return context;
}

/**
 * Create tenant-aware database query conditions
 */
export function createTenantQuery(
  tenantId: string,
  additionalConditions: any = {}
) {
  return {
    tenantId,
    ...additionalConditions,
  };
}

/**
 * Create tenant-aware response with proper headers
 */
export function createTenantResponse(
  data: unknown,
  context: TenantContext,
  status = 200
): NextResponse {
  const response = NextResponse.json(data, { status });

  // Add tenant context headers for debugging and logging
  response.headers.set('x-tenant-id', context.tenantId);
  response.headers.set('x-user-id', context.userId);
  response.headers.set('x-response-tenant', context.tenantId);

  return response;
}

/**
 * Create tenant error response
 */
export function createTenantErrorResponse(
  error: string,
  context: TenantContext,
  status = 400
): NextResponse {
  return createTenantResponse(
    {
      success: false,
      error,
      tenantId: context.tenantId,
    },
    context,
    status
  );
}

/**
 * Check if user has permission for tenant operation
 */
export function hasTenantPermission(
  context: TenantContext,
  requiredRole: 'USER' | 'tenant_admin' | 'super_admin' = 'member'
): boolean {
  const roleHierarchy = {
    USER: 1,
    TENANT_ADMIN: 2,
    SUPER_ADMIN: 3,
  };

  const userLevel =
    roleHierarchy[context.userRole as keyof typeof roleHierarchy] || 0;
  const requiredLevel = roleHierarchy[requiredRole];

  return userLevel >= requiredLevel;
}

/**
 * Validate user can access specific tenant
 * Super admins can access any tenant, regular users only their own
 */
export function canAccessTenant(
  context: TenantContext,
  targetTenantId: string
): boolean {
  // Super admins can access any tenant
  if (context.userRole === 'super_admin') {
    return true;
  }

  // Regular users can only access their own tenant
  return context.tenantId === targetTenantId;
}

/**
 * Create tenant-aware pagination
 */
export function createTenantPagination(
  page: number,
  limit: number,
  total: number,
  tenantId: string
) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasNext: page * limit < total,
    hasPrev: page > 1,
    tenantId, // Include tenant context in pagination
  };
}

/**
 * Log tenant operation for audit trail
 */
export function logTenantOperation(
  context: TenantContext,
  operation: string,
  resource: string,
  resourceId?: string,
  details?: any
) {
  // In production, this would write to audit logs
  logger.info('Tenant Operation:', {
    tenantId: context.tenantId,
    userId: context.userId,
    userRole: context.userRole,
    operation,
    resource,
    resourceId,
    details,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Example usage in API routes:
 *
 * export async function GET(request: NextRequest) {
 *   const context = validateTenantContext(request);
 *   if (context instanceof NextResponse) {
 *     return context; // Error response
 *   }
 *
 *   // Now context is guaranteed to be valid
 *   const data = await prisma.model.findMany({
 *     where: createTenantQuery(context.tenantId)
 *   });
 *
 *   return createTenantResponse({ data }, context);
 * }
 */
