/**
 * Super Admin - Tenant Subscriptions API Route
 *
 * API route for managing subscriptions for a specific tenant.
 * Provides access to subscription data, metadata, and management.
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

const subscriptionsQuerySchema = z.object({
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('50'),
  status: z.string().optional(),
  plan: z.string().optional(),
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
    const query = subscriptionsQuerySchema.parse({
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '50',
      status: searchParams.get('status') || undefined,
      plan: searchParams.get('plan') || undefined,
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

    if (query.plan) {
      whereClause.plan = query.plan;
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

    // Get subscriptions with pagination
    const [subscriptions, totalCount] = await Promise.all([
      prisma.subscription.findMany({
        where: whereClause,
        include: {
          plan: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
      }),
      prisma.subscription.count({
        where: whereClause,
      }),
    ]);

    // Get subscription statistics
    const subscriptionStats = await prisma.subscription.groupBy({
      by: ['status', 'plan'],
      where: { tenantId: id },
      _count: { id: true },
      _sum: { amount: true },
    });

    // Process subscription statistics
    const statsProcessed = {
      totalSubscriptions: totalCount,
      totalRevenue: subscriptionStats.reduce(
        (sum, stat) => sum + (stat._sum.amount || 0),
        0
      ),
      byStatus: subscriptionStats.reduce(
        (acc, stat) => {
          acc[stat.status] = (acc[stat.status] || 0) + stat._count.id;
          return acc;
        },
        {} as Record<string, number>
      ),
      byPlan: subscriptionStats.reduce(
        (acc, stat) => {
          acc[stat.plan] = (acc[stat.plan] || 0) + stat._count.id;
          return acc;
        },
        {} as Record<string, number>
      ),
    };

    const response = {
      subscriptions,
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
    logger.error('Error fetching tenant subscriptions:', error as Error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch tenant subscriptions' },
      { status: 500 }
    );
  }
}
