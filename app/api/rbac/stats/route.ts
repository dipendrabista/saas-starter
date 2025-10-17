/**
 * RBAC Stats API
 *
 * Get statistics for RBAC dashboard
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { jwtService } from '@/lib/auth/jwt.service';
import { userHasPermission } from '@/lib/rbac/permission-service';

const prisma = new PrismaClient();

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
    const hasPermission = await userHasPermission(user.id, 'rbac:view_stats');
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to view RBAC statistics' },
        { status: 403 }
      );
    }

    const isSuperAdmin = await userHasPermission(user.id, 'admin:super_access');
    const tenantId = isSuperAdmin ? undefined : user.tenantId;

    // Get all stats in parallel
    const [
      totalRoles,
      totalPermissions,
      totalUsers,
      activeUserRoles,
      recentActivity,
    ] = await Promise.all([
      // Total roles
      prisma.role.count({
        where: {
          isActive: true,
          ...(tenantId ? { tenantId } : {}),
        },
      }),

      // Total permissions
      prisma.permission.count({
        where: {
          isActive: true,
          ...(tenantId ? { tenantId } : {}),
        },
      }),

      // Total users
      prisma.user.count({
        where: {
          ...(tenantId ? { tenantId } : {}),
        },
      }),

      // Active user role assignments
      prisma.userRole.count({
        where: {
          isActive: true,
        },
      }),

      // Recent RBAC activity from audit logs (last 10)
      prisma.auditLog.findMany({
        where: {
          action: {
            in: [
              'role.created',
              'role.updated',
              'role.deleted',
              'role.assigned',
              'role.revoked',
              'role.permissions.updated',
            ],
          },
          ...(tenantId ? { tenantId } : {}),
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 10,
      }),
    ]);

    // Format recent activity from audit logs
    const formattedActivity = recentActivity.map((item) => {
      const metadata =
        typeof item.metadata === 'string'
          ? JSON.parse(item.metadata)
          : item.metadata;

      let actionDisplay = '';
      let details = '';

      switch (item.action) {
        case 'role.created':
          actionDisplay = 'Role Created';
          details = `New role "${metadata?.roleName || 'Unknown'}" was created`;
          break;
        case 'role.updated':
          actionDisplay = 'Role Updated';
          details = `Role "${metadata?.roleName || 'Unknown'}" was updated`;
          break;
        case 'role.deleted':
          actionDisplay = 'Role Deleted';
          details = `Role "${metadata?.roleName || 'Unknown'}" was deleted`;
          break;
        case 'role.assigned':
          actionDisplay = 'Role Assigned';
          details = `Role "${metadata?.roleName || 'Unknown'}" was assigned to a user`;
          break;
        case 'role.revoked':
          actionDisplay = 'Role Revoked';
          details = `Role "${metadata?.roleName || 'Unknown'}" was revoked from a user`;
          break;
        case 'role.permissions.updated':
          actionDisplay = 'Permissions Updated';
          details = `Permissions for role "${metadata?.roleName || 'Unknown'}" were updated (${metadata?.added || 0} added, ${metadata?.removed || 0} removed)`;
          break;
        default:
          actionDisplay = 'Activity';
          details = item.action;
      }

      return {
        action: actionDisplay,
        details,
        actor: item.actorEmail || 'System',
        time: item.createdAt,
        event: item.action,
        severity: item.severity,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        totalRoles,
        totalPermissions,
        totalUsers,
        activeUserRoles,
        recentActivity: formattedActivity,
      },
    });
  } catch (error: any) {
    console.error('Failed to fetch RBAC stats:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch statistics',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
