/**
 * API Route: Delete User
 * DELETE /api/rbac/users/[userId]
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { authService } from '@/lib/auth';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

export async function DELETE(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    // Verify authentication
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const decoded = await authService.verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const currentUserId = decoded.userId;
    const targetUserId = params.userId;

    // Prevent self-deletion
    if (currentUserId === targetUserId) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete your own account' },
        { status: 400 }
      );
    }

    // Check if current user has permission to delete users
    const currentUser = await prisma.user.findUnique({
      where: { id: currentUserId },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if current user has rbac:delete_user permission
    const hasDeletePermission = currentUser.userRoles.some(userRole =>
      userRole.role.rolePermissions.some(rolePerm =>
        rolePerm.permission.resource === 'rbac' &&
        rolePerm.permission.action === 'delete_user'
      )
    );

    if (!hasDeletePermission) {
      return NextResponse.json(
        { success: false, error: 'Insufficient permissions to delete users' },
        { status: 403 }
      );
    }

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      include: {
        userRoles: {
          include: {
            role: true
          }
        }
      }
    });

    if (!targetUser) {
      return NextResponse.json(
        { success: false, error: 'Target user not found' },
        { status: 404 }
      );
    }

    // Check if target user is a super admin (prevent deletion of super admins)
    const isTargetSuperAdmin = targetUser.userRoles.some(userRole =>
      userRole.role.slug === 'super_admin'
    );

    if (isTargetSuperAdmin) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete super admin users' },
        { status: 400 }
      );
    }

    // Delete user (this will cascade delete userRoles, userPermissions, etc.)
    await prisma.user.delete({
      where: { id: targetUserId }
    });

    // Log the deletion
    await prisma.auditLog.create({
      data: {
        action: 'user_deleted',
        resource: 'user',
        resourceId: targetUserId,
        details: {
          deletedUser: {
            id: targetUser.id,
            email: targetUser.email,
            name: targetUser.name
          },
          deletedBy: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name
          }
        },
        userId: currentUserId,
        actorName: currentUser.name || currentUser.email,
        severity: 'HIGH'
      }
    });

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting user:', error as Error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to delete user' 
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
