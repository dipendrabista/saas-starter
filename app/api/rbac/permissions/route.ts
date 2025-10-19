/**
 * RBAC Permissions API
 *
 * List, create, and manage permissions
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { jwtService } from '@/lib/auth/jwt.service';
import { userHasPermission } from '@/lib/rbac/permission-service';
import { z } from 'zod';
import { logger } from '@/lib/logger';
import React from 'react';

const prisma = new PrismaClient();

const permissionSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  resource: z.string().min(1),
  action: z.string().min(1),
  isSystem: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

// GET - List permissions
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
    const hasPermission = await userHasPermission(user.id, 'permission:read');
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to manage permissions' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const resourceFilter = searchParams.get('resource') || 'all';
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const includeInactive = searchParams.get('includeInactive') === 'true';
    const isSuperAdmin = await userHasPermission(user.id, 'admin:super_access');
    const tenantId = isSuperAdmin ? undefined : user.tenantId;

    // Build where clause
    const where: React.FormEvent = {
      ...(tenantId ? { OR: [{ tenantId }, { tenantId: null }] } : {}),
    };

    // Filter out Super Admin specific permissions for non-Super Admin users
    if (!isSuperAdmin) {
      where.NOT = {
        OR: [
          // Super Admin specific permissions
          { resource: 'super_admin' },
          { name: { contains: 'super_admin' } },
          { action: { contains: 'super_admin' } },
          // Admin super access permission
          { name: 'Admin: Super Access' },
          { resource: 'admin', action: 'super_access' },
          // Dashboard super admin permission
          { name: 'Dashboard: View Super Admin' },
          { resource: 'dashboard', action: 'view_super_admin' },
          // Audit permissions for Super Admin only
          { name: 'View All Tenant Audit Logs' },
          { name: 'View Tenant Comparison' },
          { name: 'View Platform-Wide Analytics' },
          // RBAC Advanced permissions for Super Admin only
          { name: 'Rbac Advanced: Manage System Roles' },
          { name: 'Rbac Role: Create System Role' },
          // Tenant Management Super Admin permissions
          { name: 'Tenant Management: Impersonate Tenant' },
          // Additional Super Admin specific resources
          { resource: 'audit', action: 'view_all_tenants' },
          { resource: 'audit_analytics', action: 'view_tenant_comparison' },
          { resource: 'audit_analytics', action: 'view_platform_wide' },
          { resource: 'rbac_advanced', action: 'manage_system_roles' },
          { resource: 'rbac_role', action: 'create_system_role' },
          { resource: 'tenant_management', action: 'impersonate_tenant' },
        ],
      };
    }

    // Status filter
    if (!includeInactive) {
      where.isActive = true;
    }

    // Resource filter
    if (resourceFilter !== 'all') {
      where.resource = resourceFilter;
    }

    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { resource: { contains: search } },
        { action: { contains: search } },
      ];
    }

    // Get total count for pagination
    const totalCount = await prisma.permission.count({ where });

    // Fetch permissions with role counts (paginated)
    const permissions = await prisma.permission.findMany({
      where,
      include: {
        rolePermissions: {
          where: {
            isActive: true,
          },
          select: {
            role: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        userPermissions: {
          where: {
            isActive: true,
          },
          select: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
    });

    // Group by resource (category)
    const grouped: Record<string, any[]> = {};

    permissions.forEach((perm) => {
      const resource = perm.resource;
      if (!grouped[resource]) {
        grouped[resource] = [];
      }

      grouped[resource].push({
        id: perm.id,
        name: perm.name,
        description: perm.description,
        resource: perm.resource,
        action: perm.action,
        isSystem: perm.isSystem,
        isActive: perm.isActive,
        assignedToRoles: perm.rolePermissions.length,
        assignedToUsers: perm.userPermissions.length,
        roles: perm.rolePermissions.map((rp) => rp.role),
      });
    });

    return NextResponse.json({
      success: true,
      data: {
        permissions,
        grouped,
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
      },
    });
  } catch (error: unknown) {
    logger.error('Failed to fetch permissions:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to fetch permissions',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

// POST - Create permission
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
    const canCreate = await userHasPermission(user.id, 'permission:create');
    if (!canCreate) {
      return NextResponse.json(
        { error: 'You do not have permission to create permissions' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validationResult = permissionSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validationResult.error.errors,
        },
        { status: 400 }
      );
    }

    const data = validationResult.data;
    const isSuperAdminCreate = await userHasPermission(user.id, 'admin:super_access');
    const tenantId = isSuperAdminCreate ? null : user.tenantId;

    // Check if permission already exists
    const existing = await prisma.permission.findFirst({
      where: {
        resource: data.resource,
        action: data.action,
        projectId: null,
        tenantId,
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Permission already exists with this resource and action' },
        { status: 409 }
      );
    }

    // Create permission
    const permission = await prisma.permission.create({
      data: {
        ...data,
        tenantId,
        projectId: null,
      },
    });

    return NextResponse.json({
      success: true,
      data: permission,
    });
  } catch (error: unknown) {
    logger.error('Failed to create permission:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to create permission',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
