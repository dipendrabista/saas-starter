/**
 * Audit Statistics API - Database-Driven
 * 
 * Returns comprehensive audit log statistics with role-based filtering
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import jwtService from '@/lib/auth/jwt.service';
import { userHasPermission } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

// GET /api/audit/stats - Get audit statistics
export async function GET(request: NextRequest) {
  try {
    // Get user from token
    const authHeader = request.headers.get('Authorization');
    const token =
      authHeader?.split(' ')[1] || request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await jwtService.getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // ✅ Database-driven: Check permissions
    const hasPermission = await userHasPermission(user.id, 'audit:view_stats');
    if (!hasPermission) {
    return NextResponse.json(
        { error: 'You do not have permission to view audit statistics' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const dateRange = searchParams.get('dateRange') || '7d';

    // Build filters
    const filters: unknown = {};

    // ✅ Database-driven: CRITICAL: Tenant filtering for non-super-admins
    const isSuperAdmin = await userHasPermission(user.id, 'admin:super_access');
    if (!isSuperAdmin) {
      filters.tenantId = user.tenantId;
    }

    // Add date filter based on range
    if (dateRange && dateRange !== 'all') {
      const endDate = new Date();
      const startDate = new Date();

      switch (dateRange) {
        case '24h':
          startDate.setHours(startDate.getHours() - 24);
          break;
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
      }

      filters.timestamp = {
        gte: startDate,
        lte: endDate,
      };
    }

    // Total logs count
    const totalLogs = await prisma.auditLog.count({
      where: filters,
    });

    // Logs by severity
    const logsBySeverity = await prisma.auditLog.groupBy({
      by: ['severity'],
      where: filters,
      _count: {
        severity: true,
      },
    });

    // Logs by category
    const logsByCategory = await prisma.auditLog.groupBy({
      by: ['category'],
      where: filters,
      _count: {
        category: true,
      },
      orderBy: {
        _count: {
          category: 'desc',
        },
      },
      take: 10,
    });

    // Top actions
    const topActions = await prisma.auditLog.groupBy({
      by: ['action'],
      where: filters,
      _count: {
        action: true,
      },
      orderBy: {
        _count: {
          action: 'desc',
        },
      },
      take: 10,
    });

    // Top actors (users)
    const topActors = await prisma.auditLog.groupBy({
      by: ['actorName', 'actorEmail'],
      where: {
        ...filters,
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
      take: 10,
    });

    // Recent critical events
    const criticalEvents = await prisma.auditLog.count({
      where: {
        ...filters,
        severity: 'CRITICAL',
      },
    });

    // Recent high severity events
    const highSeverityEvents = await prisma.auditLog.count({
      where: {
        ...filters,
        severity: 'HIGH',
      },
    });

    // Failed login attempts (authentication failures)
    const failedLogins = await prisma.auditLog.count({
      where: {
        ...filters,
        category: 'AUTHENTICATION',
        action: {
          contains: 'failed',
        },
      },
    });

    // Activity by day (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      date.setHours(0, 0, 0, 0);
      return date;
    });

    const activityByDay = await Promise.all(
      last7Days.map(async (date) => {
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

    // Unique users (actors)
    const uniqueActors = await prisma.auditLog.groupBy({
      by: ['actorId'],
      where: {
        ...filters,
        actorId: {
          not: null,
        },
      },
    });

    // Calculate events for different periods
    const last24hFilters = {
      ...filters,
      timestamp: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    };
    const last7dFilters = {
      ...filters,
      timestamp: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    };
    const last30dFilters = {
      ...filters,
      timestamp: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    };

    const [events24h, events7d, events30d] = await Promise.all([
      prisma.auditLog.count({ where: last24hFilters }),
      prisma.auditLog.count({ where: last7dFilters }),
      prisma.auditLog.count({ where: last30dFilters }),
    ]);

    // Calculate error rate (failed operations)
    const totalEvents = totalLogs || 1; // Prevent division by zero
    const errorRate = totalEvents > 0 ? (failedLogins / totalEvents) * 100 : 0;

    return NextResponse.json({
      totalEvents: totalLogs,
      events24h,
      events7d,
      events30d,
      criticalEvents,
      highEvents: highSeverityEvents,
      mediumEvents: 0, // Can be calculated if needed
      lowEvents: 0, // Can be calculated if needed
      uniqueActors: uniqueActors.length,
      errorRate: parseFloat(errorRate.toFixed(2)),
    });
  } catch (error) {
    logger.error('Error fetching audit stats:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
}
