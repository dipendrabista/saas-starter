/**
 * Role Cache Management API
 *
 * Clears role hierarchy cache after role updates
 */

import { NextRequest, NextResponse } from 'next/server';
import { jwtService } from '@/lib/auth/jwt.service';
import { clearRoleHierarchyCache } from '@/lib/rbac/role-hierarchy';
import { userHasPermission } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

/**
 * POST /api/rbac/roles/cache - Clear role hierarchy cache
 */
export async function POST(request: NextRequest) {
  try {
    // Extract token
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('access_token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get user from token
    const user = await jwtService.getUserFromToken(token);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // ✅ Database-driven: Only admins can clear cache
    const hasPermission = await userHasPermission(user.id, 'role:update');
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to clear role cache' },
        { status: 403 }
      );
    }

    // Clear the cache
    clearRoleHierarchyCache();

    return NextResponse.json({
      success: true,
      message: 'Role hierarchy cache cleared successfully',
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    logger.error('Failed to clear role cache:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to clear cache',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/rbac/roles/cache - Get cache status
 */
export async function GET(request: NextRequest) {
  try {
    // Extract token
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('access_token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get user from token
    const user = await jwtService.getUserFromToken(token);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // ✅ Database-driven: Only admins can view cache status
    const hasPermission = await userHasPermission(user.id, 'role:read');
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to view role cache status' },
        { status: 403 }
      );
    }

    const { getRoleHierarchy } = require('@/lib/rbac/role-hierarchy');
    const hierarchy = await getRoleHierarchy();

    return NextResponse.json({
      success: true,
      hierarchy,
      roleCount: Object.keys(hierarchy).length,
      cacheTTL: '5 minutes',
    });
  } catch (error: unknown) {
    logger.error('Failed to get cache status:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to get cache status',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
