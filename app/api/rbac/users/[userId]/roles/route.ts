/**
 * User Role Assignment API
 *
 * Assign/Revoke roles to/from users
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { jwtService } from '@/lib/auth/jwt.service';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { z } from 'zod';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

const assignRoleSchema = z.object({
  roleId: z.string().min(1),
  expiresAt: z.string().datetime().optional(),
  reason: z.string().optional(),
});

// POST - Assign role to user
export async function POST(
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
    const user = await jwtService.getUserFromToken(token);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Check if user is admin
    if (user.role !== 'tenant_admin' && user.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }

    const { userId } = params;
    const body = await request.json();
    const validationResult = assignRoleSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validationResult.error.errors,
        },
        { status: 400 }
      );
    }

    const { roleId, expiresAt, reason } = validationResult.data;

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, tenantId: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check tenant isolation
    if (user.role !== 'super_admin' && targetUser.tenantId !== user.tenantId) {
      return NextResponse.json(
        { error: 'Cannot assign role to user in different tenant' },
        { status: 403 }
      );
    }

    // Check if role exists
    const role = await prisma.role.findUnique({
      where: { id: roleId },
      select: { id: true, name: true, slug: true },
    });

    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }

    // Check if already assigned
    const existing = await prisma.userRole.findFirst({
      where: {
        userId,
        roleId,
        isActive: true,
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Role already assigned to user' },
        { status: 409 }
      );
    }

    // Assign role
    const userRole = await prisma.userRole.create({
      data: {
        userId,
        roleId,
        assignedBy: user.id,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isActive: true,
      },
      include: {
        role: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Update legacy role field to match the assigned role
    await prisma.user.update({
      where: { id: userId },
      data: { role: role.slug }
    });

    // Audit log
    const auditContext = createAuditContextFromHeaders(request, user);
    await audit.logAuth(auditContext, 'role.assigned', {
      userId,
      roleId,
      roleName: role.name,
      targetUserName: targetUser.name,
      targetUserEmail: targetUser.email,
      assignedBy: user.id,
      reason,
    });

    return NextResponse.json({
      success: true,
      data: userRole,
      message: `Role "${role.name}" assigned to ${targetUser.name}`,
    });
  } catch (error: unknown) {
    logger.error('Failed to assign role:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to assign role',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

// DELETE - Revoke role from user
export async function DELETE(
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
    const user = await jwtService.getUserFromToken(token);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Check if user is admin
    if (user.role !== 'tenant_admin' && user.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }

    const { userId } = params;
    const { searchParams } = new URL(request.url);
    const roleId = searchParams.get('roleId');

    if (!roleId) {
      return NextResponse.json(
        { error: 'roleId query parameter required' },
        { status: 400 }
      );
    }

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, tenantId: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check tenant isolation
    if (user.role !== 'super_admin' && targetUser.tenantId !== user.tenantId) {
      return NextResponse.json(
        { error: 'Cannot revoke role from user in different tenant' },
        { status: 403 }
      );
    }

    // Find and deactivate user role
    const userRole = await prisma.userRole.findFirst({
      where: {
        userId,
        roleId,
        isActive: true,
      },
      include: {
        role: true,
      },
    });

    if (!userRole) {
      return NextResponse.json(
        { error: 'Role assignment not found or already revoked' },
        { status: 404 }
      );
    }

    // Revoke role
    await prisma.userRole.update({
      where: { id: userRole.id },
      data: {
        isActive: false,
      },
    });

    // Update legacy role field - set to the highest priority remaining active role
    const remainingRoles = await prisma.userRole.findMany({
      where: {
        userId,
        isActive: true,
      },
      include: {
        role: true,
      },
      orderBy: {
        role: {
          slug: 'asc', // This will help prioritize roles
        },
      },
    });

    // Priority order: super_admin > tenant_admin > organization_manager > member > viewer > guest
    const rolePriority = {
      'super_admin': 1,
      'tenant_admin': 2,
      'organization_manager': 3,
      'member': 4,
      'viewer': 5,
      'guest': 6,
    };

    let primaryRole = 'member'; // Default fallback
    if (remainingRoles.length > 0) {
      const highestPriorityRole = remainingRoles.reduce((prev, current) => {
        const prevPriority = rolePriority[prev.role.slug] || 999;
        const currentPriority = rolePriority[current.role.slug] || 999;
        return currentPriority < prevPriority ? current : prev;
      });
      primaryRole = highestPriorityRole.role.slug;
    }

    await prisma.user.update({
      where: { id: userId },
      data: { role: primaryRole }
    });

    // Audit log
    const auditContext = createAuditContextFromHeaders(request, user);
    await audit.logAuth(auditContext, 'role.revoked', {
      userId,
      roleId,
      roleName: userRole.role.name,
      targetUserName: targetUser.name,
      targetUserEmail: targetUser.email,
      revokedBy: user.id,
    });

    return NextResponse.json({
      success: true,
      message: `Role "${userRole.role.name}" revoked from ${targetUser.name}`,
    });
  } catch (error: unknown) {
    logger.error('Failed to revoke role:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to revoke role',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
