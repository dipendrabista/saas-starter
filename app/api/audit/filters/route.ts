/**
 * Audit Filters API
 *
 * Returns available filter options from actual audit log data
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { withAuth } from '@/lib/auth/middleware';

const prisma = new PrismaClient();

// GET /api/audit/filters - Get available filter options
export const GET = withAuth(async (request: NextRequest, { user }: any) => {
  try {
    // Check if user has permission to view audit logs
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }

    // Build tenant filter
    const tenantFilter =
      user.role === 'SUPER_ADMIN' ? {} : { tenantId: user.tenantId };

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
      by: ['actorName', 'actorEmail'],
      where: {
        ...tenantFilter,
        actorEmail: {
          not: null,
        },
      },
      _count: {
        actorName: true,
      },
      orderBy: {
        _count: {
          actorName: 'desc',
        },
      },
      take: 20,
    });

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

    // Format response
    return NextResponse.json({
      success: true,
      data: {
        categories: categories.map((c) => ({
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
        actors: actors.map((a) => ({
          name: a.actorName,
          email: a.actorEmail,
          count: a._count.actorName,
        })),
        dateRange: {
          min: dateRange._min.timestamp,
          max: dateRange._max.timestamp,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching audit filters:', error);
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

