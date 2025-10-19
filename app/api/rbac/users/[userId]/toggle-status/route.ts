/**
 * User Status Toggle API
 * 
 * Activate/Deactivate users
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { jwtService } from '@/lib/auth/jwt.service';
import { logAuth } from '@/lib/audit';
import { userHasPermission } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

export async function PATCH(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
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
    const currentUser = await jwtService.getUserFromToken(token);
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // ✅ Database-driven: Check permissions
    const hasPermission = await userHasPermission(currentUser.id, 'user:update');
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to update user status' },
        { status: 403 }
      );
    }

    const { userId } = params;
    const body = await request.json();
    const { isActive } = body;

    if (typeof isActive !== 'boolean') {
      return NextResponse.json(
        { error: 'isActive must be a boolean' },
        { status: 400 }
      );
    }

    // Fetch user to update
    const userToUpdate = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!userToUpdate) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Prevent deactivating super admins
    if (userToUpdate.role === 'super_admin' && !isActive) {
      return NextResponse.json(
        { error: 'Cannot deactivate Super Admin users' },
        { status: 400 }
      );
    }

    // Prevent users from deactivating themselves
    if (currentUser.id === userId && !isActive) {
      return NextResponse.json(
        { error: 'Cannot deactivate your own account' },
        { status: 400 }
      );
    }

    // ✅ Database-driven: For non-SUPER_ADMIN, check tenant isolation
    const isSuperAdmin = await userHasPermission(currentUser.id, 'admin:super_access');
    if (!isSuperAdmin) {
      if (userToUpdate.tenantId !== currentUser.tenantId) {
        return NextResponse.json(
          { error: 'Cannot modify users from other tenants' },
          { status: 403 }
        );
      }
    }

    // Update user status
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        isActive,
        updatedAt: new Date(),
      },
    });

    // Audit log
    try {
      await logAuth({
        success: true,
        action: isActive ? 'user.activated' : 'user.deactivated',
        actorId: currentUser.id,
        targetUserId: userId,
        resource: 'user',
        category: 'USER_MANAGEMENT',
        severity: 'MEDIUM',
        ipAddress: request.headers.get('x-forwarded-for') || 
                   request.headers.get('x-real-ip') || 
                   'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
        metadata: JSON.stringify({
          userId,
          userName: userToUpdate.name,
          userEmail: userToUpdate.email,
          previousStatus: userToUpdate.isActive,
          newStatus: isActive,
          changedBy: currentUser.email,
          changedById: currentUser.id,
          timestamp: new Date().toISOString(),
        }),
        tenantId: currentUser.tenantId || undefined,
      });
    } catch (auditError) {
      logger.error('Audit log failed:', auditError);
      // Don't fail the request if audit fails
    }

    return NextResponse.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        isActive: updatedUser.isActive,
      },
    });
  } catch (error: unknown) {
    logger.error('Failed to toggle user status:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to update user status',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

