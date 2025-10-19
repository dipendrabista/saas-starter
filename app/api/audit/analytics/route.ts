/**
 * Audit Analytics API
 *
 * Provides comprehensive analytics for audit logs:
 * - Tenant-wise analytics
 * - User-wise analytics
 * - Organization-wise analytics
 * - Time-based trends
 * - Activity patterns
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import jwtService from '@/lib/auth/jwt.service';
import { userHasPermission } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';
import React from 'react';

export const dynamic = 'force-dynamic';

// GET /api/audit/analytics - Get audit analytics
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
    const hasPermission = await userHasPermission(
      user.id,
      'audit:view_analytics'
    );
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to view audit analytics' },
        { status: 403 }
      );
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const view = searchParams.get('view') || 'tenant'; // tenant | user | organization
    const tenantId = searchParams.get('tenantId');
    const organizationId = searchParams.get('organizationId');
    const userId = searchParams.get('userId');
    const period = searchParams.get('period') || '30d'; // 7d | 30d | 90d | 1y

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    switch (period) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
    }

    // Build base filters
    const baseWhere: React.FormEvent = {
      timestamp: {
        gte: startDate,
        lte: endDate,
      },
    };

    // ✅ Database-driven: Apply tenant isolation for non-super-admins
    const isSuperAdmin = await userHasPermission(user.id, 'admin:super_access');
    if (!isSuperAdmin) {
      baseWhere.tenantId = user.tenantId;
    } else if (tenantId) {
      baseWhere.tenantId = tenantId;
    }

    // Apply organization filter if specified
    if (organizationId) {
      baseWhere.organizationId = organizationId;
    }

    // Apply user filter if specified
    if (userId) {
      baseWhere.actorId = userId;
    }

    let analytics: unknown = {};

    // === TENANT-WISE ANALYTICS ===
    if (view === 'tenant') {
      // Total events per tenant
      const tenantStats = await prisma.auditLog.groupBy({
        by: ['tenantId'],
        where: isSuperAdmin
          ? {
              timestamp: baseWhere.timestamp,
            }
          : baseWhere,
        _count: {
          id: true,
        },
        orderBy: {
          _count: {
            id: 'desc',
          },
        },
        take: 20,
      });

      // Get tenant details
      const tenantIds = tenantStats
        .map((t) => t.tenantId)
        .filter(Boolean) as string[];
      const tenants =
        tenantIds.length > 0
          ? await prisma.tenant.findMany({
              where: {
                id: {
                  in: tenantIds,
                },
              },
              select: {
                id: true,
                name: true,
                subdomain: true,
              },
            })
          : [];

      // Format tenant stats
      const tenantAnalytics = tenantStats.map((stat) => {
        const tenant = tenants.find((t) => t.id === stat.tenantId);
        return {
          tenantId: stat.tenantId,
          tenantName: tenant?.name || 'Unknown',
          subdomain: tenant?.subdomain || 'N/A',
          totalEvents: stat._count.id,
        };
      });

      // Category breakdown per tenant
      const categoryBreakdown = await prisma.auditLog.groupBy({
        by: ['tenantId', 'category'],
        where: isSuperAdmin
          ? {
              timestamp: baseWhere.timestamp,
            }
          : baseWhere,
        _count: {
          id: true,
        },
      });

      // Severity breakdown per tenant
      const severityBreakdown = await prisma.auditLog.groupBy({
        by: ['tenantId', 'severity'],
        where: isSuperAdmin
          ? {
              timestamp: baseWhere.timestamp,
            }
          : baseWhere,
        _count: {
          id: true,
        },
      });

      analytics = {
        view: 'tenant',
        tenants: tenantAnalytics,
        categoryBreakdown: categoryBreakdown.map((cb) => ({
          tenantId: cb.tenantId,
          category: cb.category,
          count: cb._count.id,
        })),
        severityBreakdown: severityBreakdown.map((sb) => ({
          tenantId: sb.tenantId,
          severity: sb.severity,
          count: sb._count.id,
        })),
      };
    }

    // === USER-WISE ANALYTICS ===
    else if (view === 'user') {
      // Top users by activity
      const userStats = await prisma.auditLog.groupBy({
        by: ['actorId', 'actorName', 'actorEmail'],
        where: {
          ...baseWhere,
          actorId: {
            not: null,
          },
        },
        _count: {
          id: true,
        },
        orderBy: {
          _count: {
            id: 'desc',
          },
        },
        take: 50,
      });

      // Get user details with roles
      const userIds = userStats
        .map((u) => u.actorId)
        .filter(Boolean) as string[];
      const users =
        userIds.length > 0
          ? await prisma.user.findMany({
              where: {
                id: {
                  in: userIds,
                },
              },
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            })
          : [];

      // Format user stats
      const userAnalytics = userStats.map((stat) => {
        const userDetail = users.find((u) => u.id === stat.actorId);
        return {
          userId: stat.actorId,
          userName: stat.actorName || userDetail?.name || 'Unknown',
          userEmail: stat.actorEmail || userDetail?.email || 'N/A',
          userRole: userDetail?.role || 'N/A',
          totalActions: stat._count.id,
        };
      });

      // Actions breakdown per user (top users)
      const topUserIds = userStats
        .slice(0, 10)
        .map((u) => u.actorId)
        .filter(Boolean) as string[];
      const actionBreakdown =
        topUserIds.length > 0
          ? await prisma.auditLog.groupBy({
              by: ['actorId', 'action'],
              where: {
                ...baseWhere,
                actorId: {
                  in: topUserIds,
                },
              },
              _count: {
                id: true,
              },
            })
          : [];

      // Category breakdown per user
      const categoryBreakdown =
        topUserIds.length > 0
          ? await prisma.auditLog.groupBy({
              by: ['actorId', 'category'],
              where: {
                ...baseWhere,
                actorId: {
                  in: topUserIds,
                },
              },
              _count: {
                id: true,
              },
            })
          : [];

      analytics = {
        view: 'user',
        users: userAnalytics,
        actionBreakdown: actionBreakdown.map((ab) => ({
          userId: ab.actorId,
          action: ab.action,
          count: ab._count.id,
        })),
        categoryBreakdown: categoryBreakdown.map((cb) => ({
          userId: cb.actorId,
          category: cb.category,
          count: cb._count.id,
        })),
      };
    }

    // === ORGANIZATION-WISE ANALYTICS ===
    else if (view === 'organization') {
      // Get organizations for the tenant
      const orgWhere: React.FormEvent = {};
      if (!isSuperAdmin && user.tenantId) {
        orgWhere.tenantId = user.tenantId;
      } else if (tenantId) {
        orgWhere.tenantId = tenantId;
      }

      const organizations = await prisma.organization.findMany({
        where: orgWhere,
        select: {
          id: true,
          name: true,
        },
      });

      const orgIds = organizations.map((o) => o.id);

      // Get audit logs with organization context
      // Note: This requires organizationId field in AuditLog model
      const orgStats =
        orgIds.length > 0
          ? await prisma.auditLog.groupBy({
              by: ['organizationId'],
              where: {
                ...baseWhere,
                organizationId: {
                  in: orgIds,
                },
              },
              _count: {
                id: true,
              },
              orderBy: {
                _count: {
                  id: 'desc',
                },
              },
            })
          : [];

      // Format organization stats
      const orgAnalytics = orgStats.map((stat) => {
        const org = organizations.find((o) => o.id === stat.organizationId);
        return {
          organizationId: stat.organizationId,
          organizationName: org?.name || 'Unknown',
          totalEvents: stat._count.id,
        };
      });

      // Category breakdown per organization
      const categoryBreakdown =
        orgIds.length > 0
          ? await prisma.auditLog.groupBy({
              by: ['organizationId', 'category'],
              where: {
                ...baseWhere,
                organizationId: {
                  in: orgIds,
                },
              },
              _count: {
                id: true,
              },
            })
          : [];

      // Top users per organization
      const userBreakdown =
        orgIds.length > 0
          ? await prisma.auditLog.groupBy({
              by: ['organizationId', 'actorId', 'actorName'],
              where: {
                ...baseWhere,
                organizationId: {
                  in: orgIds,
                },
                actorId: {
                  not: null,
                },
              },
              _count: {
                id: true,
              },
              orderBy: {
                _count: {
                  id: 'desc',
                },
              },
              take: 100,
            })
          : [];

      analytics = {
        view: 'organization',
        organizations: orgAnalytics,
        categoryBreakdown: categoryBreakdown.map((cb) => ({
          organizationId: cb.organizationId,
          category: cb.category,
          count: cb._count.id,
        })),
        userBreakdown: userBreakdown.map((ub) => ({
          organizationId: ub.organizationId,
          userId: ub.actorId,
          userName: ub.actorName,
          actionsCount: ub._count.id,
        })),
      };
    }

    // === COMMON ANALYTICS (for all views) ===

    // Time-based trend (daily aggregation) - Using Prisma groupBy instead of raw SQL
    const logs = await prisma.auditLog.findMany({
      where: baseWhere,
      select: {
        timestamp: true,
      },
    });

    // Group logs by date manually (since SQLite has limitations)
    const dailyTrendMap = new Map<string, number>();
    logs.forEach((log) => {
      const dateKey = log.timestamp.toISOString().split('T')[0];
      dailyTrendMap.set(dateKey, (dailyTrendMap.get(dateKey) || 0) + 1);
    });

    const dailyTrend = Array.from(dailyTrendMap.entries())
      .map(([date, count]) => ({
        date: new Date(date),
        count: Number(count),
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    // Overall summary
    const [totalEvents, uniqueActors, criticalEvents] = await Promise.all([
      prisma.auditLog.count({ where: baseWhere }),
      prisma.auditLog
        .groupBy({
          by: ['actorId'],
          where: {
            ...baseWhere,
            actorId: { not: null },
          },
        })
        .then((result) => result.length),
      prisma.auditLog.count({
        where: {
          ...baseWhere,
          severity: 'CRITICAL',
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      analytics: {
        ...analytics,
        summary: {
          totalEvents,
          uniqueActors,
          criticalEvents,
          period,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
        trend: dailyTrend.map((d) => ({
          date: d.date,
          count: Number(d.count),
        })),
      },
      filters: {
        view,
        tenantId: tenantId || null,
        organizationId: organizationId || null,
        userId: userId || null,
        period,
      },
    });
  } catch (error) {
    logger.error('❌ Audit Analytics API Error:', error as Error);
    logger.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch audit analytics',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
