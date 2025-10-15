/**
 * Audit Statistics API
 *
 * Returns audit log statistics and metrics
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { withAuth } from '@/lib/auth/middleware';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// GET /api/audit/stats - Get audit statistics
export const GET = withAuth(async (request: NextRequest, { user }: any) => {
  try {
    // Check if user has permission to view audit logs
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '30');
    const tenantId = searchParams.get('tenantId') || user.tenantId;

    // Build filters
    const filters: any = {};
    if (user.role !== 'SUPER_ADMIN') {
      filters.tenantId = user.tenantId;
    } else if (tenantId) {
      filters.tenantId = tenantId;
    }

    // Add date filter if specified
    if (days > 0) {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      filters.timestamp = {
        gte: startDate,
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

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalLogs,
          criticalEvents,
          highSeverityEvents,
          failedLogins,
          uniqueUsers: uniqueActors.length,
        },
        severity: logsBySeverity.map((s) => ({
          severity: s.severity,
          count: s._count.severity,
        })),
        categories: logsByCategory.map((c) => ({
          category: c.category,
          count: c._count.category,
        })),
        topActions: topActions.map((a) => ({
          action: a.action,
          count: a._count.action,
        })),
        topActors: topActors.map((a) => ({
          name: a.actorName,
          email: a.actorEmail,
          count: a._count.actorName,
        })),
        activityByDay,
      },
      filters: {
        days,
        tenantId,
      },
    });
  } catch (error) {
    console.error('Error fetching audit stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
});
