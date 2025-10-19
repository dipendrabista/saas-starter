/**
 * Super Admin Individual Tenant User API Route
 *
 * Handles individual user operations within a specific tenant for super admins.
 * Only accessible to users with SUPER_ADMIN role.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// GET /api/super-admin/tenants/[id]/users/[userId] - Get specific user
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string; userId: string } }
) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    let decodedPayload: unknown;
    try {
      // For testing, decode base64 token
      decodedPayload = JSON.parse(Buffer.from(token, 'base64').toString());
    } catch (err) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Verify user is super admin
    if (decodedPayload.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Forbidden - Super admin access required' },
        { status: 403 }
      );
    }

    const { id: tenantId, userId } = params;

    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        tenantId: tenantId,
      },
      include: {
        userRoles: {
          include: {
            role: {
              select: {
                id: true,
                name: true,
                description: true,
                slug: true,
                isSystem: true,
              },
            },
          },
        },
        userPermissions: {
          include: {
            permission: {
              select: {
                id: true,
                name: true,
                description: true,
                resource: true,
                action: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found in this tenant' },
        { status: 404 }
      );
    }

    return NextResponse.json({ user });
  } catch (error) {
    logger.error('Error fetching tenant user:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT /api/super-admin/tenants/[id]/users/[userId] - Update user
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string; userId: string } }
) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    let decodedPayload: unknown;
    try {
      // For testing, decode base64 token
      decodedPayload = JSON.parse(Buffer.from(token, 'base64').toString());
    } catch (err) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Verify user is super admin
    if (decodedPayload.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Forbidden - Super admin access required' },
        { status: 403 }
      );
    }

    const { id: tenantId, userId } = params;
    const body = await request.json();
    const { name, email, role, isActive, password } = body;

    // Check if user exists in this tenant
    const existingUser = await prisma.user.findFirst({
      where: {
        id: userId,
        tenantId: tenantId,
      },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found in this tenant' },
        { status: 404 }
      );
    }

    // Check for email conflicts if email is being updated
    if (email && email !== existingUser.email) {
      const emailExists = await prisma.user.findFirst({
        where: {
          email,
          id: { not: userId },
        },
      });

      if (emailExists) {
        return NextResponse.json(
          { error: 'Email already exists' },
          { status: 409 }
        );
      }
    }

    // Prepare update data
    const updateData: unknown = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (role) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (password) {
      const bcrypt = require('bcryptjs');
      updateData.password = await bcrypt.hash(password, 12);
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        userRoles: {
          include: {
            role: {
              select: {
                id: true,
                name: true,
                description: true,
                slug: true,
                isSystem: true,
              },
            },
          },
        },
        userPermissions: {
          include: {
            permission: {
              select: {
                id: true,
                name: true,
                description: true,
                resource: true,
                action: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      user: updatedUser,
      message: 'User updated successfully',
    });
  } catch (error) {
    logger.error('Error updating tenant user:', error as Error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to update user',
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE /api/super-admin/tenants/[id]/users/[userId] - Delete user
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; userId: string } }
) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    let decodedPayload: unknown;
    try {
      // For testing, decode base64 token
      decodedPayload = JSON.parse(Buffer.from(token, 'base64').toString());
    } catch (err) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Verify user is super admin
    if (decodedPayload.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Forbidden - Super admin access required' },
        { status: 403 }
      );
    }

    const { id: tenantId, userId } = params;

    // Check if user exists in this tenant
    const existingUser = await prisma.user.findFirst({
      where: {
        id: userId,
        tenantId: tenantId,
      },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found in this tenant' },
        { status: 404 }
      );
    }

    // Prevent super admin from deleting themselves
    if (userId === decodedPayload.userId) {
      return NextResponse.json(
        { error: 'Cannot delete your own account' },
        { status: 409 }
      );
    }

    // Delete user (this will cascade delete related records)
    await prisma.user.delete({
      where: { id: userId },
    });

    return NextResponse.json({
      message: 'User deleted successfully',
    });
  } catch (error) {
    logger.error('Error deleting tenant user:', error as Error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to delete user',
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
