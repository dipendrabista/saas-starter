/**
 * Single Role Management API
 *
 * GET /api/rbac/roles/[roleId] - Get single role details
 * PUT /api/rbac/roles/[roleId] - Update role
 * DELETE /api/rbac/roles/[roleId] - Delete role
 */

import { NextRequest, NextResponse } from 'next/server';
import { jwtService } from '@/lib/auth/jwt.service';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// GET - Get single role
export async function GET(
  request: NextRequest,
  { params }: { params: { roleId: string } }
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

    const { roleId } = params;

    // Get role with details
    const role = await prisma.role.findUnique({
      where: { id: roleId },
      include: {
        rolePermissions: {
          where: { isActive: true },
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
        userRoles: {
          where: { isActive: true },
          include: {
            user: {
              select: {
                id: true,
                email: true,
                fullName: true,
              },
            },
          },
        },
      },
    });

    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }

    // Transform response
    const transformedRole = {
      id: role.id,
      name: role.name,
      description: role.description,
      slug: role.slug,
      isSystem: role.isSystem,
      isProtected: role.isProtected,
      isActive: role.isActive,
      tenantId: role.tenantId,
      organizationId: role.organizationId,
      projectId: role.projectId,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
      permissions: role.rolePermissions.map((rp) => rp.permission),
      users: role.userRoles.map((ur) => ur.user),
      permissionCount: role.rolePermissions.length,
      userCount: role.userRoles.length,
    };

    return NextResponse.json({
      success: true,
      data: transformedRole,
    });
  } catch (error: unknown) {
    logger.error('Failed to fetch role:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to fetch role',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

// PUT - Update role
export async function PUT(
  request: NextRequest,
  { params }: { params: { roleId: string } }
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

    const { roleId } = params;
    const body = await request.json();
    const { name, description } = body;

    // Check if role exists
    const existingRole = await prisma.role.findUnique({
      where: { id: roleId },
    });

    if (!existingRole) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }

    // Build update data
    const updateData: unknown = {};

    // Allow name update for both system and custom roles
    if (name) {
      updateData.name = name;
    }

    // Allow description update for both system and custom roles
    if (description !== undefined) {
      updateData.description = description;
    }

    // Note: slug is never updated for system roles (protected)

    // Ensure at least one field is being updated
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      );
    }

    // Update role
    const updatedRole = await prisma.role.update({
      where: { id: roleId },
      data: updateData,
    });

    // Log audit
    const auditContext = createAuditContextFromHeaders(request, user);
    await audit.logDataModification(auditContext, 'role.updated', {
      roleId: updatedRole.id,
      roleName: updatedRole.name,
      changes: { name, description },
      success: true,
    });

    return NextResponse.json({
      success: true,
      data: updatedRole,
      message: 'Role updated successfully',
    });
  } catch (error: unknown) {
    logger.error('Failed to update role:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to update role',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

// DELETE - Delete role
export async function DELETE(
  request: NextRequest,
  { params }: { params: { roleId: string } }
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

    const { roleId } = params;

    // Check if role exists
    const role = await prisma.role.findUnique({
      where: { id: roleId },
      include: {
        userRoles: {
          where: { isActive: true },
        },
      },
    });

    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }

    // ⭐ SAFEGUARD 1: Cannot delete protected roles
    if (role.isProtected) {
      return NextResponse.json(
        {
          error: 'Cannot delete protected role',
          details:
            'This role is critical for system functionality and cannot be deleted.',
        },
        { status: 403 }
      );
    }

    // ⭐ SAFEGUARD 2: Only SUPER_ADMIN can delete system roles
    if (role.isSystem && user.role !== 'super_admin') {
      return NextResponse.json(
        {
          error: 'Insufficient permissions',
          details: 'Only Super Admin can delete system-level roles.',
        },
        { status: 403 }
      );
    }

    // ⭐ SAFEGUARD 3: Cannot delete if role has active users
    if (role.userRoles.length > 0) {
      return NextResponse.json(
        {
          error: 'Role is in use',
          details: `Cannot delete role. It is currently assigned to ${role.userRoles.length} user(s). Please reassign or remove these users before deleting.`,
          userCount: role.userRoles.length,
        },
        { status: 400 }
      );
    }

    // ⭐ SAFEGUARD 4: Tenant isolation - Admins can only delete roles in their tenant
    if (user.role !== 'super_admin') {
      if (role.tenantId !== user.tenantId) {
        return NextResponse.json(
          {
            error: 'Unauthorized',
            details: 'You can only delete roles within your own tenant.',
          },
          { status: 403 }
        );
      }
    }

    // Soft delete: deactivate instead of hard delete
    await prisma.role.update({
      where: { id: roleId },
      data: {
        isActive: false,
      },
    });

    // Log audit
    const auditContext = createAuditContextFromHeaders(request, user);
    await audit.logDataModification(auditContext, 'role.deleted', {
      roleId: role.id,
      roleName: role.name,
      roleSlug: role.slug,
      success: true,
    });

    return NextResponse.json({
      success: true,
      message: 'Role deleted successfully',
    });
  } catch (error: unknown) {
    logger.error('Failed to delete role:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to delete role',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
