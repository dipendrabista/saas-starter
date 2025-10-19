/**
 * Tenant Middleware
 *
 * Middleware for detecting and handling tenant context in requests.
 * Supports subdomain, custom domain, and header-based tenant detection.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { tenantService } from './service';
import { TenantDetectionResult } from './types';

const prisma = new PrismaClient();

export interface TenantContext {
  tenant: {
    id: string;
    name: string;
    slug: string;
    domain?: string;
    subdomain?: string;
    subscription: string;
    isActive: boolean;
  } | null;
  detectionMethod: 'subdomain' | 'domain' | 'header' | 'none';
  error?: string;
}

/**
 * Extract tenant information from request
 */
export async function extractTenantFromRequest(
  request: NextRequest
): Promise<TenantContext> {
  const hostname = request.headers.get('host') || '';
  const subdomain = request.headers.get('x-tenant-subdomain') || undefined;
  const customDomain = request.headers.get('x-tenant-domain') || undefined;

  const result: TenantDetectionResult = await tenantService.detectTenant(
    hostname,
    subdomain,
    customDomain
  );

  return {
    tenant: result.tenant
      ? {
          id: result.tenant.id,
          name: result.tenant.name,
          slug: result.tenant.slug,
          domain: result.tenant.domain || undefined,
          subdomain: result.tenant.subdomain || undefined,
          subscription: result.tenant.subscription,
          isActive: result.tenant.isActive,
        }
      : null,
    detectionMethod: result.detectionMethod,
    error: result.error,
  };
}

/**
 * Add tenant context to response headers
 */
export function addTenantContextToResponse(
  response: NextResponse,
  context: TenantContext
): NextResponse {
  if (context.tenant) {
    response.headers.set('x-tenant-id', context.tenant.id);
    response.headers.set('x-tenant-name', context.tenant.name);
    response.headers.set('x-tenant-slug', context.tenant.slug);
    response.headers.set('x-tenant-subscription', context.tenant.subscription);
  }

  response.headers.set('x-tenant-detection-method', context.detectionMethod);

  if (context.error) {
    response.headers.set('x-tenant-error', context.error);
  }

  return response;
}

/**
 * Check if request is for a tenant-specific route
 */
export function isTenantRoute(pathname: string): boolean {
  // Routes that don't require tenant context
  const publicRoutes = [
    '/',
    '/pricing',
    '/about',
    '/contact',
    '/auth/login',
    '/auth/signup',
    '/auth/forgot-password',
    '/auth/reset-password',
    '/api/auth',
    '/api/health',
    '/api/webhooks',
  ];

  // Check if pathname starts with any public route
  return !publicRoutes.some((route) => pathname.startsWith(route));
}

/**
 * Check if request is for super admin routes
 */
export function isSuperAdminRoute(pathname: string): boolean {
  return pathname.startsWith('/super-admin');
}

/**
 * Get tenant-aware database query conditions
 */
export function getTenantQueryConditions(tenantId: string | null) {
  if (!tenantId) {
    return { tenantId: null };
  }

  return { tenantId };
}

/**
 * Validate tenant access for user
 */
export async function validateTenantAccess(
  userId: string,
  tenantId: string
): Promise<{ hasAccess: boolean; isAdmin: boolean; error?: string }> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        tenantId: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      return { hasAccess: false, isAdmin: false, error: 'User not found' };
    }

    if (!user.isActive) {
      return {
        hasAccess: false,
        isAdmin: false,
        error: 'User account is inactive',
      };
    }

    // Super admin can access any tenant
    if (user.role === 'super_admin') {
      return { hasAccess: true, isAdmin: true };
    }

    // Regular users can only access their own tenant
    if (user.tenantId !== tenantId) {
      return {
        hasAccess: false,
        isAdmin: false,
        error: 'Access denied to this tenant',
      };
    }

    const isAdmin = user.role === 'tenant_admin';
    return { hasAccess: true, isAdmin };
  } catch (error) {
    return {
      hasAccess: false,
      isAdmin: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Create tenant-aware API response
 */
export function createTenantAwareResponse(
  data: unknown,
  context: TenantContext,
  status = 200
): NextResponse {
  const response = NextResponse.json(data, { status });
  return addTenantContextToResponse(response, context);
}

/**
 * Create tenant error response
 */
export function createTenantErrorResponse(
  error: string,
  context: TenantContext,
  status = 400
): NextResponse {
  const response = NextResponse.json(
    { error, tenant: context.tenant?.name || 'Unknown' },
    { status }
  );
  return addTenantContextToResponse(response, context);
}
