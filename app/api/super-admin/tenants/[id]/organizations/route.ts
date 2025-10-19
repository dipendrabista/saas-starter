/**
 * Super Admin - Tenant Organizations API Route
 *
 * API route for managing organizations for a specific tenant.
 * Provides access to organization data, metadata, and management.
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

const organizationsQuerySchema = z.object({
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('50'),
  status: z.string().optional(),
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
    const query = organizationsQuerySchema.parse({
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '50',
      status: searchParams.get('status') || undefined,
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

    if (query.status) {
      whereClause.status = query.status;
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

    // Get organizations with pagination
    const [organizations, totalCount] = await Promise.all([
      prisma.organization.findMany({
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
          _count: {
            select: {
              users: true,
              projects: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
      }),
      prisma.organization.count({
        where: whereClause,
      }),
    ]);

    // Get organization statistics
    const organizationStats = await prisma.organization.groupBy({
      by: ['status'],
      where: { tenantId: id },
      _count: { id: true },
    });

    // Process organization statistics
    const statsProcessed = {
      totalOrganizations: totalCount,
      byStatus: organizationStats.reduce(
        (acc, stat) => {
          acc[stat.status] = stat._count.id;
          return acc;
        },
        {} as Record<string, number>
      ),
    };

    const response = {
      organizations,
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
    logger.error('Error fetching tenant organizations:', error as Error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch tenant organizations' },
      { status: 500 }
    );
  }
}
