/**
 * Refresh Permissions API
 *
 * Force refresh user permissions without re-login
 */

import { NextRequest, NextResponse } from 'next/server';
import { jwtService } from '@/lib/auth/jwt.service';
import { getUserPermissions } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication token not found' },
        { status: 401 }
      );
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decodedUser = await jwtService.getUserFromToken(token);
    if (!decodedUser) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Fetch fresh permissions from database
    const userPerms = await getUserPermissions(decodedUser.id);

    // Generate new token with updated permissions
    // Extract just the permissions array, not the whole object
    const newToken = jwtService.generateAccessToken({
      userId: decodedUser.id,
      email: decodedUser.email,
      role: userPerms.role,
      tenantId: decodedUser.tenantId,
      permissions: userPerms.permissions, // This is already the array from getUserPermissions
    });

    return NextResponse.json({
      success: true,
      message: 'Permissions refreshed successfully',
      data: {
        access_token: newToken,
        permissions: userPerms.permissions,
        permissionCount: userPerms.permissions.length,
        role: userPerms.role,
        isSuper: userPerms.isSuper,
      },
    });
  } catch (error: unknown) {
    logger.error('Error refreshing permissions:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to refresh permissions',
        details: error.message,
      },
      { status: 500 }
    );
  }
}
