/**
 * Audit Filters API
 *
 * Returns available filter options from actual audit log data
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { withAuth } from '@/lib/auth/middleware';
import { getAllowedCategories } from '@/lib/audit/permission-filter';
import { userHasPermission } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// GET /api/audit/filters - Get available filter options
export const GET = withAuth(async (request: NextRequest, { user }: any) => {
  try {
    // ✅ Database-driven: Check if user has permission to view audit logs
    const hasPermission = await userHasPermission(user.id, 'audit:read');
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to view audit filters' },
        { status: 403 }
      );
    }

    // ✅ Database-driven: Build tenant filter
    const isSuperAdmin = await userHasPermission(user.id, 'admin:super_access');
    const tenantFilter = isSuperAdmin ? {} : { tenantId: user.tenantId };

    // Get unique categories from audit logs
    const categories = await prisma.auditLog.groupBy({
      by: ['category'],
      where: tenantFilter,
      _count: {
        category: true,
      },
      orderBy: {
        _count: {
          category: 'desc',
        },
      },
    });

    // Get unique severities from audit logs
    const severities = await prisma.auditLog.groupBy({
      by: ['severity'],
      where: tenantFilter,
      _count: {
        severity: true,
      },
      orderBy: {
        _count: {
          severity: 'desc',
        },
      },
    });

    // Get unique actions from audit logs (top 20)
    const actions = await prisma.auditLog.groupBy({
      by: ['action'],
      where: tenantFilter,
      _count: {
        action: true,
      },
      orderBy: {
        _count: {
          action: 'desc',
        },
      },
      take: 20,
    });

    // Get unique resources from audit logs (top 20)
    const resources = await prisma.auditLog.groupBy({
      by: ['resource'],
      where: tenantFilter,
      _count: {
        resource: true,
      },
      orderBy: {
        _count: {
          resource: 'desc',
        },
      },
      take: 20,
    });

    // Get unique actors (users who performed actions)
    const actors = await prisma.auditLog.groupBy({
      by: ['actorId', 'actorName', 'actorEmail'],
      where: {
        ...tenantFilter,
        actorId: {
          not: null,
        },
      },
      _count: {
        actorId: true,
      },
      orderBy: {
        _count: {
          actorId: 'desc',
        },
      },
      take: 50,
    });

    // Get unique tenants (only for Super Admin)
    let tenants: unknown[] = [];
    if (user.role === 'super_admin') {
      const tenantGroups = await prisma.auditLog.groupBy({
        by: ['tenantId'],
        where: {
          tenantId: {
            not: null,
          },
        },
        _count: {
          tenantId: true,
        },
        orderBy: {
          _count: {
            tenantId: 'desc',
          },
        },
      });

      // Fetch tenant names
      const tenantIds = tenantGroups.map((t) => t.tenantId).filter(Boolean);
      if (tenantIds.length > 0) {
        const tenantData = await prisma.tenant.findMany({
          where: {
            id: {
              in: tenantIds as string[],
            },
          },
          select: {
            id: true,
            name: true,
          },
        });

        tenants = tenantGroups.map((t) => {
          const tenant = tenantData.find((td) => td.id === t.tenantId);
          return {
            value: t.tenantId,
            label: tenant?.name || 'Unknown Tenant',
            count: t._count.tenantId,
          };
        });
      }
    }

    // Get date range
    const dateRange = await prisma.auditLog.aggregate({
      where: tenantFilter,
      _min: {
        timestamp: true,
      },
      _max: {
        timestamp: true,
      },
    });

    // Get user's allowed categories based on permissions
    const allowedCategories = getAllowedCategories(user.role);

    // Format response - filter categories by user permissions
    return NextResponse.json({
      success: true,
      data: {
        categories: categories
          .filter((c) => allowedCategories.includes(c.category))
          .map((c) => ({
            value: c.category,
            label: formatCategoryLabel(c.category),
            count: c._count.category,
          })),
        severities: severities.map((s) => ({
          value: s.severity,
          label: s.severity,
          count: s._count.severity,
        })),
        actions: actions.map((a) => ({
          value: a.action,
          label: a.action,
          count: a._count.action,
        })),
        resources: resources.map((r) => ({
          value: r.resource,
          label: r.resource,
          count: r._count.resource,
        })),
        users: actors.map((a) => ({
          value: a.actorId,
          label: `${a.actorName}${a.actorEmail ? ` (${a.actorEmail})` : ''}`,
          name: a.actorName,
          email: a.actorEmail,
          count: a._count.actorId,
        })),
        tenants: tenants, // Only populated for Super Admin
        dateRange: {
          min: dateRange._min.timestamp,
          max: dateRange._max.timestamp,
        },
      },
    });
  } catch (error) {
    logger.error('Error fetching audit filters:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch filter options' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
});

// Helper function to format category labels
function formatCategoryLabel(category: string): string {
  return category
    .split('_')
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
}
