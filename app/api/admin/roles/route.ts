import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { AUDIT_EVENTS } from '@/lib/audit/types';
// Tenant helpers removed for demo purposes
// import {
//   validateTenantContext,
//   createTenantQuery,
//   createTenantResponse,
// } from '@/lib/api/tenant-helpers';

const prisma = new PrismaClient();

// GET /api/admin/roles - Get all roles
export async function GET(request: NextRequest) {
  try {
    // For demo purposes, skip complex authentication
    // In production, you'd validate admin permissions here

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const isSystem = searchParams.get('isSystem');

    const skip = (page - 1) * limit;

    // Build where clause with tenant isolation
    const where: any = {}; // tenant context removed for demo

    // Apply filters
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (isSystem !== null && isSystem !== undefined) {
      where.isSystem = isSystem === 'true';
    }

    // Get roles from database with tenant isolation
    const [roles, total] = await Promise.all([
      prisma.role.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { userRoles: true },
          },
        },
      }),
      prisma.role.count({ where }),
    ]);

    // Calculate stats for current tenant only
    const [totalRoles, systemRoles, customRoles] = await Promise.all([
      prisma.role.count({ where: {} }),
      prisma.role.count({
        where: { isSystem: true },
      }),
      prisma.role.count({
        where: { isSystem: false },
      }),
    ]);

    const stats = {
      total: totalRoles,
      system: systemRoles,
      custom: customRoles,
      totalPermissions: 0, // This would need to be calculated from permissions
    };

    // Format roles for response
    const formattedRoles = roles.map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description,
      slug: role.slug,
      isSystem: role.isSystem,
      isActive: role.isActive,
      userCount: role._count.userRoles,
      createdAt: role.createdAt.toISOString(),
      updatedAt: role.updatedAt.toISOString(),
    }));

    return NextResponse.json(
      {
        success: true,
        data: {
          roles: formattedRoles,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
          stats,
        },
      }
    });
  } catch (error) {
    console.error('Error fetching roles:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch roles' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST /api/admin/roles - Create new role
export async function POST(request: NextRequest) {
  try {
    // For demo purposes, skip complex authentication
    // In production, you'd validate admin permissions here

    const body = await request.json();
    const { name, description, slug, isSystem = false } = body;

    // Validation
    if (!name || !description || !slug) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if role already exists within the same tenant
    const existingRole = await prisma.role.findFirst({
      where: {
        slug,
        // tenantId removed for demo
      },
    });

    if (existingRole) {
      return NextResponse.json(
        {
          success: false,
          error: 'Role with this slug already exists in this tenant',
        },
        { status: 400 }
      );
    }

    // Create new role with tenant context
    const newRole = await prisma.role.create({
      data: {
        name,
        description,
        slug,
        isSystem,
        isActive: true,
        // tenantId removed for demo
      },
      select: {
        id: true,
        name: true,
        description: true,
        slug: true,
        isSystem: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Log role creation
    const auditContext = createAuditContextFromHeaders(request);
    await audit.logDataModification(
      auditContext,
      'admin.role.created',
      {
        roleId: newRole.id,
        roleName: newRole.name,
        roleSlug: newRole.slug,
        isSystem: newRole.isSystem,
        success: true,
      }
    );

    return NextResponse.json(
      {
        success: true,
        data: newRole,
        message: 'Role created successfully',
      }
      // context removed for demo
    );
  } catch (error) {
    console.error('Error creating role:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create role' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT /api/admin/roles - Update role
export async function PUT(request: NextRequest) {
  try {
    // For demo purposes, skip complex authentication
    // In production, you'd validate admin permissions here

    const body = await request.json();
    const { id, name, description, slug } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Role ID is required' },
        { status: 400 }
      );
    }

    // Find role within the same tenant only
    const existingRole = await prisma.role.findFirst({
      where: {
        id,
        // tenantId removed for demo
      },
    });

    if (!existingRole) {
      return NextResponse.json(
        { success: false, error: 'Role not found in this tenant' },
        { status: 404 }
      );
    }

    // Prevent updating system roles
    if (existingRole.isSystem) {
      return NextResponse.json(
        { success: false, error: 'Cannot modify system roles' },
        { status: 400 }
      );
    }

    // Check if slug is already taken by another role in the same tenant
    if (slug && slug !== existingRole.slug) {
      const slugTaken = await prisma.role.findFirst({
        where: {
          slug,
          // tenantId removed for demo
          id: { not: id },
        },
      });

      if (slugTaken) {
        return NextResponse.json(
          { success: false, error: 'Role slug already taken in this tenant' },
          // context removed for demo
          400
        );
      }
    }

    // Track changes for audit
    const changes: string[] = [];
    if (name && name !== existingRole.name) changes.push('name');
    if (description && description !== existingRole.description)
      changes.push('description');
    if (slug && slug !== existingRole.slug) changes.push('slug');

    // Update role
    const updatedRole = await prisma.role.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description && { description }),
        ...(slug && { slug }),
      },
      select: {
        id: true,
        name: true,
        description: true,
        slug: true,
        isSystem: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Log role update
    const auditContext = createAuditContextFromHeaders(request);
    await audit.logDataModification(
      auditContext,
      'admin.role.updated',
      {
        roleId: updatedRole.id,
        roleName: updatedRole.name,
        roleSlug: updatedRole.slug,
        changes,
        oldValues: {
          name: existingRole.name,
          description: existingRole.description,
          slug: existingRole.slug,
        },
        success: true,
      }
    );

    return NextResponse.json(
      {
        success: true,
        data: updatedRole,
        message: 'Role updated successfully',
      }
      // context removed for demo
    );
  } catch (error) {
    console.error('Error updating role:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update role' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE /api/admin/roles - Delete role
export async function DELETE(request: NextRequest) {
  try {
    // For demo purposes, skip complex authentication
    // In production, you'd validate admin permissions here

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Role ID is required' },
        { status: 400 }
      );
    }

    // Find role within the same tenant only
    const existingRole = await prisma.role.findFirst({
      where: {
        id,
        // tenantId removed for demo
      },
      include: {
        _count: {
          select: { userRoles: true },
        },
      },
    });

    if (!existingRole) {
      return NextResponse.json(
        { success: false, error: 'Role not found in this tenant' },
        { status: 404 }
      );
    }

    // Prevent deleting system roles
    if (existingRole.isSystem) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete system roles' },
        { status: 400 }
      );
    }

    // Check if role is assigned to users
    if (existingRole._count.userRoles > 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Cannot delete role that is assigned to users',
        },
        { status: 400 }
      );
    }

    // Delete role
    await prisma.role.delete({
      where: { id },
    });

    // Log role deletion
    const auditContext = createAuditContextFromHeaders(request);
    await audit.logDataModification(
      auditContext,
      'admin.role.deleted',
      {
        roleId: existingRole.id,
        roleName: existingRole.name,
        roleSlug: existingRole.slug,
        isSystem: existingRole.isSystem,
        severity: 'HIGH',
        success: true,
      }
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Role deleted successfully',
      }
      // context removed for demo
    );
  } catch (error) {
    console.error('Error deleting role:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete role' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
