/**
 * Roles Management API
 *
 * GET /api/rbac/roles - List all roles
 * POST /api/rbac/roles - Create new role
 */

import { NextRequest, NextResponse } from 'next/server';
import { jwtService } from '@/lib/auth/jwt.service';
import { RoleManager } from '@/lib/rbac/role-manager';
import { RESOURCES, ACTIONS } from '@/lib/rbac/constants';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { userHasPermission } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';
import React from 'react';

export const dynamic = 'force-dynamic';

// GET /api/rbac/roles - List all roles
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

    // ✅ Database-driven: Check permissions
    const hasPermission = await userHasPermission(user.id, 'role:read');
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to manage roles' },
        { status: 403 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId') || user.tenantId;
    const organizationId = searchParams.get('organizationId');
    const projectId = searchParams.get('projectId');
    const includeInactive = searchParams.get('includeInactive') === 'true';
    const includeSystemParam = searchParams.get('includeSystem');
    const includeSystem =
      includeSystemParam === 'true' || includeSystemParam === null; // Default to true
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const roleType = searchParams.get('roleType') || 'all'; // 'all', 'system', 'custom'

    // Build where clause with proper AND conditions
    const where: React.FormEvent = {
      AND: [],
    };

    // ✅ Database-driven: Tenant filtering - show system roles (NULL) + tenant-specific roles
    const isSuperAdmin = await userHasPermission(user.id, 'admin:super_access');
    if (!isSuperAdmin) {
      // Regular admin: show system roles (NULL) and own tenant roles, but exclude Super Admin role
      where.AND.push({
        OR: [
          { tenantId: user.tenantId }, 
          { 
            AND: [
              { tenantId: null },
              { slug: { not: 'super_admin' } }
            ]
          }
        ],
      });
    } else if (tenantId) {
      // Super admin with tenant filter: show that tenant's roles and system roles
      where.AND.push({
        OR: [{ tenantId: tenantId }, { tenantId: null }],
      });
    }
    // Super admin without filter: show all roles (no tenantId filter)

    // For RBAC dashboard, only show tenant-level and system-level roles (NULL org/project)
    // Filter out organization and project specific roles unless explicitly requested
    if (organizationId) {
      where.AND.push({ organizationId });
    } else {
      where.AND.push({ organizationId: null });
    }

    if (projectId) {
      where.AND.push({ projectId });
    } else {
      where.AND.push({ projectId: null });
    }

    // Active filter
    if (!includeInactive) {
      where.AND.push({ isActive: true });
    }

    // System role filter - only exclude system roles if explicitly includeSystem=false
    if (!includeSystem) {
      where.AND.push({ isSystem: false });
    }

    // Role type filter (system vs custom)
    if (roleType === 'system') {
      where.AND.push({ isSystem: true });
    } else if (roleType === 'custom') {
      where.AND.push({ isSystem: false });
    }

    // Search filter
    if (search) {
      where.AND.push({
        OR: [
          { name: { contains: search } },
          { slug: { contains: search } },
          { description: { contains: search } },
        ],
      });
    }

    // Get roles directly from Prisma
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    // Get total count for pagination
    const totalCount = await prisma.role.count({ where });

    const roles = await prisma.role.findMany({
      where,
      include: {
        rolePermissions: {
          where: { isActive: true },
          select: {
            permissionId: true,
          },
        },
        userRoles: {
          where: { isActive: true },
          select: {
            userId: true,
          },
        },
      },
      orderBy: [{ name: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
    });

    // Transform response
    const transformedRoles = roles.map((role) => ({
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
      permissionCount: role.rolePermissions.length,
      userCount: role.userRoles.length,
    }));

    return NextResponse.json({
      success: true,
      data: transformedRoles,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error: unknown) {
    logger.error('Error fetching roles:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch roles', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/rbac/roles - Create new role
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

    // ✅ Database-driven: Check permissions
    const canCreate = await userHasPermission(user.id, 'role:create');
    if (!canCreate) {
      return NextResponse.json(
        { error: 'You do not have permission to create roles' },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const {
      name,
      description,
      slug,
      tenantId,
      organizationId,
      projectId,
      isSystem,
    } = body;

    // Validate required fields
    if (!name || !slug) {
      return NextResponse.json(
        { error: 'Name and slug are required' },
        { status: 400 }
      );
    }

    // Validate slug format
    if (!/^[a-z][a-z0-9_]*$/.test(slug)) {
      return NextResponse.json(
        {
          error:
            'Invalid slug format. Must start with lowercase letter and contain only lowercase letters, numbers, and underscores.',
        },
        { status: 400 }
      );
    }

    // ✅ Database-driven: Only SUPER_ADMIN can create system roles (tenantId = null)
    const isSuperAdminCreate = await userHasPermission(user.id, 'admin:super_access');
    const isCreatingSystemRole = isSystem === true || tenantId === null;

    if (isCreatingSystemRole && !isSuperAdminCreate) {
      return NextResponse.json(
        { error: 'Only Super Admin can create system-level roles' },
        { status: 403 }
      );
    }

    // Determine tenantId based on user role and request
    let finalTenantId: string | null = null;
    if (isSuperAdmin) {
      // Super Admin can create:
      // - System roles (tenantId = null)
      // - Tenant-specific roles (tenantId = provided)
      finalTenantId = isCreatingSystemRole ? null : tenantId || user.tenantId;
    } else {
      // Regular Admin can only create roles for their own tenant
      finalTenantId = user.tenantId;
    }

    // Create role with Prisma directly (simple schema)
    const role = await prisma.role.create({
      data: {
        name,
        description,
        slug,
        isSystem: isCreatingSystemRole,
        isProtected: false, // New roles are not protected by default
        isActive: true,
        tenantId: finalTenantId,
        organizationId,
        projectId,
      },
    });

    // Log audit
    const auditContext = createAuditContextFromHeaders(request, user);
    await audit.logDataModification(auditContext, 'role.created', {
      roleId: role.id,
      roleName: role.name,
      roleSlug: role.slug,
      success: true,
    });

    return NextResponse.json(
      {
        success: true,
        data: role,
        message: 'Role created successfully',
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    logger.error('Error creating role:', error as Error);

    return NextResponse.json(
      {
        error: 'Failed to create role',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
