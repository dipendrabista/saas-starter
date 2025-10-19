/**
 * RBAC Role Permissions API
 *
 * Manage permissions assigned to a role
 */

import { NextRequest, NextResponse } from 'next/server';
import { jwtService } from '@/lib/auth/jwt.service';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

// GET /api/rbac/roles/[roleId]/permissions - Get role's permissions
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

    // Get role with permissions
    const role = await prisma.role.findUnique({
      where: { id: roleId },
      include: {
        rolePermissions: {
          where: { isActive: true },
          include: {
            permission: true,
          },
        },
      },
    });

    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }

    // Get all available permissions grouped by resource
    const allPermissions = await prisma.permission.findMany({
      where: {
        isActive: true,
        OR: [{ tenantId: user.tenantId }, { tenantId: null }],
      },
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
    });

    // Group permissions by resource
    const grouped: Record<string, any[]> = {};
    allPermissions.forEach((perm) => {
      if (!grouped[perm.resource]) {
        grouped[perm.resource] = [];
      }

      // Check if this permission is assigned to the role
      const isAssigned = role.rolePermissions.some(
        (rp) => rp.permissionId === perm.id
      );

      grouped[perm.resource].push({
        id: perm.id,
        name: perm.name,
        description: perm.description,
        resource: perm.resource,
        action: perm.action,
        isSystem: perm.isSystem,
        isAssigned,
      });
    });

    // Get assigned permission IDs
    const assignedPermissionIds = role.rolePermissions.map(
      (rp) => rp.permissionId
    );

    return NextResponse.json({
      success: true,
      data: {
        role: {
          id: role.id,
          name: role.name,
          slug: role.slug,
          description: role.description,
          isSystem: role.isSystem,
        },
        permissions: {
          grouped,
          all: allPermissions.map((p) => ({
            id: p.id,
            name: p.name,
            description: p.description,
            resource: p.resource,
            action: p.action,
            isSystem: p.isSystem,
            isAssigned: assignedPermissionIds.includes(p.id),
          })),
          assigned: assignedPermissionIds,
        },
        stats: {
          total: allPermissions.length,
          assigned: assignedPermissionIds.length,
          available: allPermissions.length - assignedPermissionIds.length,
          categories: Object.keys(grouped).length,
        },
      },
    });
  } catch (error: unknown) {
    logger.error('Error fetching role permissions:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to fetch role permissions',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

// PUT /api/rbac/roles/[roleId]/permissions - Update role permissions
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
    const { permissionIds } = body;

    if (!Array.isArray(permissionIds)) {
      return NextResponse.json(
        { error: 'permissionIds must be an array' },
        { status: 400 }
      );
    }

    // Get role
    const role = await prisma.role.findUnique({
      where: { id: roleId },
      include: {
        rolePermissions: {
          where: { isActive: true },
        },
      },
    });

    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }

    // Get current assigned permission IDs
    const currentPermissionIds = role.rolePermissions.map(
      (rp) => rp.permissionId
    );

    // Calculate changes
    const toAdd = permissionIds.filter(
      (id) => !currentPermissionIds.includes(id)
    );
    const toRemove = currentPermissionIds.filter(
      (id) => !permissionIds.includes(id)
    );

    // Remove permissions
    if (toRemove.length > 0) {
      await prisma.rolePermission.updateMany({
        where: {
          roleId,
          permissionId: { in: toRemove },
        },
        data: {
          isActive: false,
        },
      });
    }

    // Add new permissions
    for (const permissionId of toAdd) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId,
            permissionId,
          },
        },
        update: {
          isActive: true,
        },
        create: {
          roleId,
          permissionId,
          isActive: true,
        },
      });
    }

    // Get updated role permissions
    const updatedRole = await prisma.role.findUnique({
      where: { id: roleId },
      include: {
        rolePermissions: {
          where: { isActive: true },
          include: {
            permission: true,
          },
        },
      },
    });

    // Log audit
    const auditContext = createAuditContextFromHeaders(request, user);
    await audit.logDataModification(auditContext, 'role.permissions.updated', {
      roleId: role.id,
      roleName: role.name,
      added: toAdd.length,
      removed: toRemove.length,
      total: permissionIds.length,
      success: true,
    });

    return NextResponse.json({
      success: true,
      data: {
        role: {
          id: updatedRole!.id,
          name: updatedRole!.name,
          permissionCount: updatedRole!.rolePermissions.length,
        },
        changes: {
          added: toAdd.length,
          removed: toRemove.length,
        },
      },
      message: 'Permissions updated successfully',
    });
  } catch (error: unknown) {
    logger.error('Error updating role permissions:', error as Error);

    // Log error
    try {
      const user = await jwtService.getUserFromToken(
        request.headers.get('authorization')?.replace('Bearer ', '') ||
          request.cookies.get('access_token')?.value ||
          ''
      );
      if (user) {
        const auditContext = createAuditContextFromHeaders(request, user);
        await audit.logError(
          auditContext,
          'role.permissions.update.failed',
          error,
          { roleId: params.roleId }
        );
      }
    } catch (auditError) {
      logger.error('Failed to log audit error:', auditError);
    }

    return NextResponse.json(
      {
        error: 'Failed to update role permissions',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
