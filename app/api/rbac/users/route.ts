/**
 * RBAC Users API
 *
 * List users with their roles and permissions
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { jwtService } from '@/lib/auth/jwt.service';
import { userHasPermission } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';
import React from 'react';

const prisma = new PrismaClient();

// GET - List users with roles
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
    const hasPermission = await userHasPermission(user.id, 'user:read');
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to manage users' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const roleFilter = searchParams.get('role');
    const statusFilter = searchParams.get('status'); // 'active' | 'inactive' | 'all'
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const isSuperAdmin = await userHasPermission(user.id, 'admin:super_access');
    const tenantId = isSuperAdmin ? undefined : user.tenantId;

    // Build where clause
    const where: React.FormEvent = {
      ...(tenantId ? { tenantId } : {}),
    };

    // Status filter
    if (statusFilter && statusFilter !== 'all') {
      where.isActive = statusFilter === 'active';
    }

    // Legacy role filter (for backward compatibility)
    if (roleFilter && roleFilter !== 'all') {
      where.role = roleFilter;
    }

    // Search filter (case-insensitive for SQLite)
    if (search) {
      const searchLower = search.toLowerCase();
      // Note: SQLite doesn't support case-insensitive contains directly
      // We'll filter on client-side or use raw query
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
      ];
    }

    // Fetch users with their roles and permissions
    const users = await prisma.user.findMany({
      where,
      include: {
        userRoles: {
          where: {
            isActive: true,
          },
          include: {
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
          include: {
            permission: {
              select: {
                id: true,
                name: true,
                resource: true,
                action: true,
              },
            },
          },
        },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Get total count for pagination
    const totalCount = await prisma.user.count({ where });

    // Format response
    const formattedUsers = users.map((u) => {
      const assignedRoles = u.userRoles.map((ur) => ({
        id: ur.roleId,
        name: ur.role.name,
        slug: ur.role.slug,
        assignedAt: ur.assignedAt,
      }));

      const directPermissions = u.userPermissions.map((up) => ({
        id: up.permissionId,
        name: up.permission.name,
        resource: up.permission.resource,
        action: up.permission.action,
        grantedAt: up.grantedAt,
      }));

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role, // Legacy role field
        isActive: u.isActive,
        createdAt: u.createdAt,
        assignedRoles,
        directPermissions,
        // Actual counts
        rolesCount: assignedRoles.length,
        directPermissionsCount: directPermissions.length,
        totalPermissions: directPermissions.length,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        users: formattedUsers,
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
      },
    });
  } catch (error: unknown) {
    logger.error('Failed to fetch users:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to fetch users',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
