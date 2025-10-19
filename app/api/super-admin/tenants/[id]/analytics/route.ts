/**
 * Super Admin - Tenant Analytics API Route
 * 
 * API route for fetching analytics data for a specific tenant.
 * Provides insights into tenant usage, user activity, and performance metrics.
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

    // Get analytics data for the tenant
    const [
      userStats,
      projectStats,
      organizationStats,
      subscriptionStats,
      recentActivity,
      userGrowth,
      projectGrowth,
    ] = await Promise.all([
      // User statistics
      prisma.user.groupBy({
        by: ['role', 'isActive'],
        where: { tenantId: id },
        _count: { id: true },
      }),
      
      // Project statistics
      prisma.project.groupBy({
        by: ['status'],
        where: { tenantId: id },
        _count: { id: true },
      }),
      
      // Organization statistics
      prisma.organization.groupBy({
        by: ['status'],
        where: { tenantId: id },
        _count: { id: true },
      }),
      
      // Subscription statistics
      prisma.subscription.findMany({
        where: { tenantId: id },
        select: {
          id: true,
          status: true,
          plan: true,
          currentPeriodStart: true,
          currentPeriodEnd: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 1,
      }),
      
      // Recent activity (last 30 days)
      prisma.auditLog.findMany({
        where: {
          tenantId: id,
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
        select: {
          id: true,
          action: true,
          entityType: true,
          entityId: true,
          userId: true,
          createdAt: true,
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      
      // User growth over time (last 12 months)
      prisma.user.groupBy({
        by: ['createdAt'],
        where: {
          tenantId: id,
          createdAt: {
            gte: new Date(Date.now() - 12 * 30 * 24 * 60 * 60 * 1000),
          },
        },
        _count: { id: true },
        orderBy: { createdAt: 'asc' },
      }),
      
      // Project growth over time (last 12 months)
      prisma.project.groupBy({
        by: ['createdAt'],
        where: {
          tenantId: id,
          createdAt: {
            gte: new Date(Date.now() - 12 * 30 * 24 * 60 * 60 * 1000),
          },
        },
        _count: { id: true },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    // Process user statistics
    const userStatsProcessed = {
      total: userStats.reduce((sum, stat) => sum + stat._count.id, 0),
      active: userStats.filter(stat => stat.isActive).reduce((sum, stat) => sum + stat._count.id, 0),
      inactive: userStats.filter(stat => !stat.isActive).reduce((sum, stat) => sum + stat._count.id, 0),
      byRole: userStats.reduce((acc, stat) => {
        acc[stat.role] = (acc[stat.role] || 0) + stat._count.id;
        return acc;
      }, {} as Record<string, number>),
    };

    // Process project statistics
    const projectStatsProcessed = {
      total: projectStats.reduce((sum, stat) => sum + stat._count.id, 0),
      byStatus: projectStats.reduce((acc, stat) => {
        acc[stat.status] = stat._count.id;
        return acc;
      }, {} as Record<string, number>),
    };

    // Process organization statistics
    const organizationStatsProcessed = {
      total: organizationStats.reduce((sum, stat) => sum + stat._count.id, 0),
      byStatus: organizationStats.reduce((acc, stat) => {
        acc[stat.status] = stat._count.id;
        return acc;
      }, {} as Record<string, number>),
    };

    // Process subscription statistics
    const subscriptionStatsProcessed = {
      current: subscriptionStats[0] || null,
      total: subscriptionStats.length,
    };

    // Process user growth data
    const userGrowthProcessed = userGrowth.map(stat => ({
      month: stat.createdAt.toISOString().slice(0, 7), // YYYY-MM format
      count: stat._count.id,
    }));

    // Process project growth data
    const projectGrowthProcessed = projectGrowth.map(stat => ({
      month: stat.createdAt.toISOString().slice(0, 7), // YYYY-MM format
      count: stat._count.id,
    }));

    const analytics = {
      userStats: userStatsProcessed,
      projectStats: projectStatsProcessed,
      organizationStats: organizationStatsProcessed,
      subscriptionStats: subscriptionStatsProcessed,
      recentActivity,
      userGrowth: userGrowthProcessed,
      projectGrowth: projectGrowthProcessed,
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json({ analytics });
  } catch (error) {
    logger.error('Error fetching tenant analytics:', error as Error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch tenant analytics' },
      { status: 500 }
    );
  }
}
