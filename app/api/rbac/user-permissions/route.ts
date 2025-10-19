/**
 * User Permissions API - Database-Driven
 * 
 * GET /api/rbac/user-permissions - Get current user's permissions from database
 */

import { NextRequest, NextResponse } from 'next/server';
import jwtService from '@/lib/auth/jwt.service';
import { getUserPermissions } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Get user from token
    const authHeader = request.headers.get('Authorization');
    const token =
      authHeader?.split(' ')[1] || request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await jwtService.getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Get permissions from database
    const userPermissions = await getUserPermissions(user.id);

    return NextResponse.json({
      success: true,
      data: {
        userId: user.id,
        role: userPermissions.role,
        permissions: userPermissions.permissions,
        isSuper: userPermissions.isSuper,
        hasRBAC: userPermissions.permissions.includes('rbac:view_dashboard') ||
          userPermissions.permissions.includes('*:*'),
        hasAudit: userPermissions.permissions.includes('audit:read') ||
          userPermissions.permissions.includes('*:*'),
      },
    });
  } catch (error) {
    logger.error('Error fetching user permissions:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch permissions' },
      { status: 500 }
    );
  }
}

