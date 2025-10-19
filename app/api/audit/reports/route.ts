/**
 * Audit Reports API - Dashboard with Charts & Graphs
 *
 * Returns:
 * - Top 5 Active Users
 * - Most Active Days (Events per day)
 * - Event Types Distribution
 * - Severity Distribution
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import jwtService from '@/lib/auth/jwt.service';
import { userHasPermission } from '@/lib/rbac/permission-service';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Get user from token
    const authHeader = request.headers.get('Authorization');
    const token =
      authHeader?.split(' ')[1] || request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized - No token' },
        { status: 401 }
      );
    }

    const user = await jwtService.getUserFromToken(token);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // ✅ Database-driven: Check permissions
    const hasPermission = await userHasPermission(
      user.id,
      'audit:view_reports'
    );
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to view audit reports' },
        { status: 403 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const selectedTenantId = searchParams.get('tenantId');

    // Build filters
    const filters: unknown = {};

    // ✅ Database-driven: CRITICAL: Tenant filtering for non-super-admins
    const isSuperAdmin = await userHasPermission(user.id, 'admin:super_access');
    if (!isSuperAdmin) {
      filters.tenantId = user.tenantId;
    } else if (selectedTenantId && selectedTenantId !== 'all') {
      // Super Admin with specific tenant selected
      filters.tenantId = selectedTenantId;
    }

    // Date range: Last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    filters.timestamp = {
      gte: thirtyDaysAgo,
    };

    // 1. Top 5 Active Users
    const topUsers = await prisma.auditLog.groupBy({
      by: ['actorId', 'actorName', 'actorEmail'],
      where: {
        ...filters,
        actorId: { not: null },
      },
      _count: { actorId: true },
      orderBy: { _count: { actorId: 'desc' } },
      take: 5,
    });

    // 2. Events Per Day (Last 30 days)
    const eventsPerDay = await Promise.all(
      Array.from({ length: 30 }, async (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (29 - i));
        date.setHours(0, 0, 0, 0);
        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);

        const count = await prisma.auditLog.count({
          where: {
            ...filters,
            timestamp: {
              gte: date,
              lt: nextDay,
            },
          },
        });

        return {
          date: date.toISOString().split('T')[0],
          count,
        };
      })
    );

    // 3. Event Types Distribution (Top 10)
    const eventTypes = await prisma.auditLog.groupBy({
      by: ['action'],
      where: filters,
      _count: { action: true },
      orderBy: { _count: { action: 'desc' } },
      take: 10,
    });

    // 4. Severity Distribution
    const severityDistribution = await prisma.auditLog.groupBy({
      by: ['severity'],
      where: filters,
      _count: { severity: true },
      orderBy: { _count: { severity: 'desc' } },
    });

    // 5. Category Distribution
    const categoryDistribution = await prisma.auditLog.groupBy({
      by: ['category'],
      where: filters,
      _count: { category: true },
      orderBy: { _count: { category: 'desc' } },
      take: 10,
    });

    // 6. Most Sensitive Events (Delete, Critical, High)
    const sensitiveEvents = await prisma.auditLog.count({
      where: {
        ...filters,
        OR: [
          { action: { contains: 'DELETE' } },
          { action: { contains: 'REMOVE' } },
          { severity: 'CRITICAL' },
          { severity: 'HIGH' },
        ],
      },
    });

    // 7. Hourly Distribution (Last 24 hours)
    const hourlyDistribution = await Promise.all(
      Array.from({ length: 24 }, async (_, i) => {
        const hourStart = new Date();
        hourStart.setHours(i, 0, 0, 0);
        const hourEnd = new Date(hourStart);
        hourEnd.setHours(hourStart.getHours() + 1);

        const count = await prisma.auditLog.count({
          where: {
            ...filters,
            timestamp: {
              gte: hourStart,
              lt: hourEnd,
            },
          },
        });

        return {
          hour: `${i}:00`,
          count,
        };
      })
    );

    // Get tenant info if filtering by tenant
    let tenantInfo = null;
    if (filters.tenantId) {
      tenantInfo = await prisma.tenant.findUnique({
        where: { id: filters.tenantId },
        select: {
          id: true,
          name: true,
          slug: true,
          subscription: true,
        },
      });
    }

    return NextResponse.json({
      topUsers: topUsers.map((u) => ({
        name: u.actorName,
        email: u.actorEmail,
        count: u._count.actorId,
      })),
      eventsPerDay,
      eventTypes: eventTypes.map((e) => ({
        name: e.action,
        count: e._count.action,
      })),
      severityDistribution: severityDistribution.map((s) => ({
        name: s.severity,
        count: s._count.severity,
      })),
      categoryDistribution: categoryDistribution.map((c) => ({
        name: c.category,
        count: c._count.category,
      })),
      sensitiveEvents,
      hourlyDistribution,
      dateRange: {
        from: thirtyDaysAgo.toISOString(),
        to: new Date().toISOString(),
      },
      tenantInfo,
      isSuperAdmin,
      filterScope:
        selectedTenantId === 'all'
          ? 'platform'
          : filters.tenantId
            ? 'tenant'
            : 'platform',
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        error: 'Failed to fetch audit reports',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
