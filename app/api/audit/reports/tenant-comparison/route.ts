/**
 * Audit Reports - Tenant Comparison API
 * 
 * For Super Admin: Compare audit activity across all tenants
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import jwtService from '@/lib/auth/jwt.service';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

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

    // Only Super Admin can access tenant comparison
    if (user.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Only Super Admins can view tenant comparison' },
        { status: 403 }
      );
    }

    // Date range: Last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Get all tenants with their audit stats
    const tenants = await prisma.tenant.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        subscription: true,
        isActive: true,
      },
    });

    // Get audit stats for each tenant
    const tenantComparison = await Promise.all(
      tenants.map(async (tenant) => {
        const [
          totalEvents,
          last30DaysEvents,
          criticalEvents,
          activeUsers,
        ] = await Promise.all([
          // Total events
          prisma.auditLog.count({
            where: { tenantId: tenant.id },
          }),
          
          // Last 30 days events
          prisma.auditLog.count({
            where: {
              tenantId: tenant.id,
              timestamp: { gte: thirtyDaysAgo },
            },
          }),
          
          // Critical/High severity events
          prisma.auditLog.count({
            where: {
              tenantId: tenant.id,
              timestamp: { gte: thirtyDaysAgo },
              severity: { in: ['CRITICAL', 'HIGH'] },
            },
          }),
          
          // Unique active users
          prisma.auditLog.findMany({
            where: {
              tenantId: tenant.id,
              timestamp: { gte: thirtyDaysAgo },
              actorId: { not: null },
            },
            distinct: ['actorId'],
            select: { actorId: true },
          }),
        ]);

        return {
          tenantId: tenant.id,
          tenantName: tenant.name,
          tenantSlug: tenant.slug,
          subscription: tenant.subscription,
          isActive: tenant.isActive,
          stats: {
            totalEvents,
            last30DaysEvents,
            criticalEvents,
            activeUsers: activeUsers.length,
          },
        };
      })
    );

    // Sort by last 30 days activity (most active first)
    tenantComparison.sort((a, b) => b.stats.last30DaysEvents - a.stats.last30DaysEvents);

    // Calculate platform totals
    const platformTotals = tenantComparison.reduce(
      (acc, tenant) => ({
        totalEvents: acc.totalEvents + tenant.stats.totalEvents,
        last30DaysEvents: acc.last30DaysEvents + tenant.stats.last30DaysEvents,
        criticalEvents: acc.criticalEvents + tenant.stats.criticalEvents,
        activeUsers: acc.activeUsers + tenant.stats.activeUsers,
      }),
      { totalEvents: 0, last30DaysEvents: 0, criticalEvents: 0, activeUsers: 0 }
    );

    return NextResponse.json({
      tenants: tenantComparison,
      platformTotals,
      dateRange: {
        from: thirtyDaysAgo.toISOString(),
        to: new Date().toISOString(),
      },
    });
  } catch (error: unknown) {
    logger.error('Failed to fetch tenant comparison:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to fetch tenant comparison',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

