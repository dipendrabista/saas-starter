/**
 * Super Admin - Tenant Audit Logs API Route
 *
 * API route for managing audit logs for a specific tenant.
 * Provides access to audit log data, metadata, and management.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { logger } from '@/lib/logger';
import React from 'react';

const prisma = new PrismaClient();

// Validation schemas
const tenantIdSchema = z.object({
  id: z.string().uuid(),
});

const auditLogsQuerySchema = z.object({
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('50'),
  action: z.string().optional(),
  entityType: z.string().optional(),
  userId: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = tenantIdSchema.parse({ id: params.id });
    const { searchParams } = new URL(request.url);
    const query = auditLogsQuerySchema.parse({
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '50',
      action: searchParams.get('action') || undefined,
      entityType: searchParams.get('entityType') || undefined,
      userId: searchParams.get('userId') || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
    });

    // Check if tenant exists
    const tenant = await prisma.tenant.findUnique({
      where: { id },
    });

    if (!tenant) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
    }

    // Build where clause for filtering
    const whereClause: React.FormEvent = {
      tenantId: id,
    };

    if (query.action) {
      whereClause.action = query.action;
    }

    if (query.entityType) {
      whereClause.entityType = query.entityType;
    }

    if (query.userId) {
      whereClause.userId = query.userId;
    }

    if (query.startDate || query.endDate) {
      whereClause.createdAt = {};
      if (query.startDate) {
        whereClause.createdAt.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        whereClause.createdAt.lte = new Date(query.endDate);
      }
    }

    // Calculate pagination
    const skip = (query.page - 1) * query.limit;

    // Get audit logs with pagination
    const [auditLogs, totalCount] = await Promise.all([
      prisma.auditLog.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
      }),
      prisma.auditLog.count({
        where: whereClause,
      }),
    ]);

    // Get audit log statistics
    const auditLogStats = await prisma.auditLog.groupBy({
      by: ['action', 'entityType'],
      where: { tenantId: id },
      _count: { id: true },
    });

    // Process audit log statistics
    const statsProcessed = {
      totalAuditLogs: totalCount,
      byAction: auditLogStats.reduce(
        (acc, stat) => {
          acc[stat.action] = (acc[stat.action] || 0) + stat._count.id;
          return acc;
        },
        {} as Record<string, number>
      ),
      byEntityType: auditLogStats.reduce(
        (acc, stat) => {
          acc[stat.entityType] = (acc[stat.entityType] || 0) + stat._count.id;
          return acc;
        },
        {} as Record<string, number>
      ),
    };

    const response = {
      auditLogs,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / query.limit),
        hasNext: query.page * query.limit < totalCount,
        hasPrev: query.page > 1,
      },
      stats: statsProcessed,
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (error) {
    logger.error('Error fetching tenant audit logs:', error as Error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch tenant audit logs' },
      { status: 500 }
    );
  }
}
