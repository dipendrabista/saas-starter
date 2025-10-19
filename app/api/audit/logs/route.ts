/**
 * Audit Logs API - Database-Driven with Pagination, Filtering & Search
 *
 * Provides role-based audit log access with comprehensive filtering
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import jwtService from '@/lib/auth/jwt.service';
import {
  canViewAuditLog,
  getAllowedCategories,
} from '@/lib/audit/permission-filter';
import { userHasPermission } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';
import React from 'react';

export const dynamic = 'force-dynamic';

// GET /api/audit/logs - Get audit logs with pagination and filters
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
    const hasPermission = await userHasPermission(user.id, 'audit:read');
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to view audit logs' },
        { status: 403 }
      );
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get('limit') || '20'))
    );
    const category = searchParams.get('category') || 'all';
    const severity = searchParams.get('severity') || 'all';
    const search = searchParams.get('search') || '';
    const dateRange = searchParams.get('dateRange') || '7d';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    const tenantFilter = searchParams.get('tenant') || 'all';
    const userFilter = searchParams.get('user') || 'all';
    const exportMode = searchParams.get('export') === 'true';

    const offset = (page - 1) * limit;

    // Build WHERE clause
    const where: React.FormEvent = {};

    // ✅ Database-driven: CRITICAL: Tenant filtering for non-super-admins
    const isSuperAdmin = await userHasPermission(user.id, 'admin:super_access');
    if (!isSuperAdmin) {
      where.tenantId = user.tenantId;
    } else {
      // Super Admin can filter by specific tenant
      if (tenantFilter && tenantFilter !== 'all') {
        where.tenantId = tenantFilter;
      }
    }

    // User filter (available for all roles)
    if (userFilter && userFilter !== 'all') {
      where.actorId = userFilter;
    }

    // Category filter
    if (category && category !== 'all') {
      where.category = category;
    }

    // Severity filter
    if (severity && severity !== 'all') {
      where.severity = severity;
    }

    // Full-Text Search filter (action, resource, resourceId, metadata, ipAddress)
    if (search && search.trim()) {
      const searchTerm = search.trim();
      where.OR = [
        { action: { contains: searchTerm } },
        { resource: { contains: searchTerm } },
        { resourceId: { contains: searchTerm } },
        { ipAddress: { contains: searchTerm } },
        { userAgent: { contains: searchTerm } },
        // Metadata search (if stored as string/JSON)
        { metadata: { contains: searchTerm } },
      ];
    }

    // Date range filter
    if (dateRange === 'custom' && dateFrom && dateTo) {
      // Custom date range
      const startDate = new Date(dateFrom);
      const endDate = new Date(dateTo);
      endDate.setHours(23, 59, 59, 999); // End of day

      where.timestamp = {
        gte: startDate,
        lte: endDate,
      };
    } else if (dateRange === 'today') {
      // Today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      where.timestamp = {
        gte: today,
        lt: tomorrow,
      };
    } else if (dateRange === 'yesterday') {
      // Yesterday
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);
      const today = new Date(yesterday);
      today.setDate(today.getDate() + 1);

      where.timestamp = {
        gte: yesterday,
        lt: today,
      };
    } else if (dateRange && dateRange !== 'all') {
      // Preset ranges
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

      where.timestamp = {
        gte: startDate,
        lte: endDate,
      };
    }

    // For export mode, get all records (limited to 10000 for safety)
    const queryLimit = exportMode ? 10000 : limit;
    const queryOffset = exportMode ? 0 : offset;

    // Debug: Log the where clause (remove in production)
    // logger.info('🔍 [AUDIT API] Query Debug:', {
    //   where,
    //   isSuperAdmin,
    //   userTenantId: user.tenantId,
    //   dateRange,
    //   page,
    //   limit
    // });

    // Fetch logs with pagination
    const [logs, totalCount] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          actor: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
          // ✅ Database-driven: Include tenant only for Super Admin
          ...(isSuperAdmin && {
            tenant: {
              select: {
                id: true,
                name: true,
              },
            },
          }),
        },
        orderBy: { timestamp: 'desc' },
        take: queryLimit,
        skip: queryOffset,
      }),
      prisma.auditLog.count({ where }),
    ]);

    // Debug: Log the results (remove in production)
    // logger.info('🔍 [AUDIT API] Results Debug:', {
    //   logsCount: logs.length,
    //   totalCount,
    //   firstLog: logs[0] || null
    // });

    // Format response with permission-based filtering
    const formattedLogs = logs
      .filter((log) => {
        // ✅ Database-driven: Use actual user permissions instead of role-based filtering
        // For now, allow all logs since user already passed audit:read permission check
        // Apply additional filtering based on user permissions and context
        // This can be extended with more specific filtering logic as needed
        return true;
      })
      .map((log) => ({
        id: log.id,
        action: log.action,
        resource: log.resource,
        resourceId: log.resourceId,
        actorId: log.actorId,
        actorName: log.actor?.name || 'System',
        actorEmail: log.actor?.email,
        actorRole: log.actor?.role,
        tenantId: log.tenantId,
        tenantName: isSuperAdmin ? (log as any).tenant?.name : undefined,
        severity: log.severity,
        category: log.category,
        metadata: log.metadata
          ? typeof log.metadata === 'string'
            ? JSON.parse(log.metadata)
            : log.metadata
          : null,
        ipAddress: log.ipAddress,
        userAgent: log.userAgent,
        timestamp: log.timestamp.toISOString(),
      }));

    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
      logs: formattedLogs,
      total: totalCount,
      page,
      totalPages,
      limit,
      hasMore: page < totalPages,
    });
  } catch (error: unknown) {
    logger.error('Failed to fetch audit logs:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to fetch audit logs',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

/**
 * 🔒 SECURITY: MODIFICATION/DELETION BLOCKED
 *
 * POST, PUT, PATCH, DELETE requests are explicitly rejected
 * to maintain audit log integrity and non-repudiation.
 */

export async function POST() {
  return NextResponse.json(
    {
      error: 'Manual creation of audit logs is not allowed',
      reason: 'Audit logs must be created automatically by the system',
    },
    { status: 403 }
  );
}

export async function PUT() {
  return NextResponse.json(
    {
      error: 'Modification of audit logs is not allowed',
      reason: 'Audit logs are immutable for compliance and non-repudiation',
    },
    { status: 403 }
  );
}

export async function PATCH() {
  return NextResponse.json(
    {
      error: 'Modification of audit logs is not allowed',
      reason: 'Audit logs are immutable for compliance and non-repudiation',
    },
    { status: 403 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    {
      error: 'Deletion of audit logs is not allowed',
      reason: 'Audit logs are immutable for compliance and non-repudiation',
    },
    { status: 403 }
  );
}
