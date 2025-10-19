/**
 * Super Admin - Tenant Billing API Route
 * 
 * API route for managing billing information for a specific tenant.
 * Provides access to subscription details, payment history, and billing management.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// Validation schema
const tenantIdSchema = z.object({
  id: z.string().uuid(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = tenantIdSchema.parse({ id: params.id });

    // Check if tenant exists
    const tenant = await prisma.tenant.findUnique({
      where: { id },
    });

    if (!tenant) {
      return NextResponse.json(
        { error: 'Tenant not found' },
        { status: 404 }
      );
    }

    // Get billing information for the tenant
    const [
      subscription,
      paymentHistory,
      billingStats,
    ] = await Promise.all([
      // Current subscription
      prisma.subscription.findFirst({
        where: { tenantId: id },
        orderBy: { createdAt: 'desc' },
        include: {
          plan: true,
        },
      }),
      
      // Payment history
      prisma.auditLog.findMany({
        where: {
          tenantId: id,
          entityType: 'SUBSCRIPTION',
          action: { in: ['CREATED', 'UPDATED', 'CANCELLED', 'RENEWED'] },
        },
        select: {
          id: true,
          action: true,
          entityId: true,
          createdAt: true,
          metadata: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      
      // Billing statistics
      prisma.subscription.groupBy({
        by: ['status', 'plan'],
        where: { tenantId: id },
        _count: { id: true },
        _sum: { amount: true },
      }),
    ]);

    // Process billing statistics
    const billingStatsProcessed = {
      totalSubscriptions: billingStats.reduce((sum, stat) => sum + stat._count.id, 0),
      totalRevenue: billingStats.reduce((sum, stat) => sum + (stat._sum.amount || 0), 0),
      byStatus: billingStats.reduce((acc, stat) => {
        acc[stat.status] = (acc[stat.status] || 0) + stat._count.id;
        return acc;
      }, {} as Record<string, number>),
      byPlan: billingStats.reduce((acc, stat) => {
        acc[stat.plan] = (acc[stat.plan] || 0) + stat._count.id;
        return acc;
      }, {} as Record<string, number>),
    };

    const billing = {
      subscription,
      paymentHistory,
      stats: billingStatsProcessed,
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json({ billing });
  } catch (error) {
    logger.error('Error fetching tenant billing:', error as Error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch tenant billing' },
      { status: 500 }
    );
  }
}
