/**
 * Revenue Analytics API Route
 *
 * Provides database-driven revenue analytics and metrics
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { AUDIT_EVENTS } from '@/lib/audit/types';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// GET /api/analytics/revenue - Get revenue analytics
export async function GET(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30d';
    const tenantId = searchParams.get('tenantId');

    if (!tenantId) {
      return NextResponse.json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();

    switch (period) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      case 'all':
        startDate.setFullYear(2020); // Start from 2020
        break;
    }

    // Fetch subscription data for the tenant
    const subscriptions = await prisma.subscription.findMany({
      where: {
        user: {
          tenantId: tenantId,
        },
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        user: true,
      },
    });

    // Fetch billing events for more detailed analytics
    const billingEvents = await prisma.auditLog.findMany({
      where: {
        tenantId: tenantId,
        action: {
          in: [
            'billing.payment_successful',
            'billing.subscription_created',
            'billing.subscription_cancelled',
            'billing.payment_failed',
          ],
        },
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Generate revenue data based on period
    const generateRevenueData = () => {
      const data = [];
      const currentDate = new Date(startDate);

      while (currentDate <= endDate) {
        const periodEnd = new Date(currentDate);

        // Determine period increment based on selected range
        if (period === '7d') {
          periodEnd.setDate(currentDate.getDate() + 1);
        } else if (period === '30d') {
          periodEnd.setDate(currentDate.getDate() + 1);
        } else if (period === '90d') {
          periodEnd.setDate(currentDate.getDate() + 7);
        } else if (period === '1y') {
          periodEnd.setMonth(currentDate.getMonth() + 1);
        } else {
          periodEnd.setMonth(currentDate.getMonth() + 1);
        }

        // Calculate metrics for this period
        const periodSubscriptions = subscriptions.filter((sub) => {
          const subDate = new Date(sub.createdAt);
          return subDate >= currentDate && subDate < periodEnd;
        });

        const periodBillingEvents = billingEvents.filter((event) => {
          const eventDate = new Date(event.createdAt);
          return eventDate >= currentDate && eventDate < periodEnd;
        });

        // Calculate revenue (simplified - in real app, use actual billing data)
        const revenue = periodSubscriptions.reduce((sum, sub) => {
          // Map subscription status to revenue
          const monthlyRevenue = sub.status === 'active' ? 29 : 0; // $29/month for active
          return sum + monthlyRevenue;
        }, 0);

        const expenses = revenue * 0.3; // Assume 30% expenses
        const profit = revenue - expenses;
        const subscriptionsCount = periodSubscriptions.length;
        const churn = periodBillingEvents.filter(
          (e) => e.action === 'billing.subscription_cancelled'
        ).length;

        // Calculate growth (simplified)
        const previousPeriodRevenue: number =
          data.length > 0 ? data[data.length - 1]?.revenue || 0 : 0;
        const growth: number =
          previousPeriodRevenue > 0
            ? ((revenue - previousPeriodRevenue) / previousPeriodRevenue) * 100
            : 0;

        data.push({
          period:
            period === '7d' || period === '30d'
              ? currentDate.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })
              : currentDate.toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric',
                }),
          revenue,
          expenses,
          profit,
          subscriptions: subscriptionsCount,
          churn,
          growth,
        });

        currentDate.setTime(periodEnd.getTime());
      }

      return data;
    };

    const revenueData = generateRevenueData();

    // Calculate overall stats
    const totalRevenue = revenueData.reduce(
      (sum, item) => sum + item.revenue,
      0
    );
    const totalSubscriptions = subscriptions.length;
    const monthlyGrowth =
      revenueData.length > 1
        ? (((revenueData[revenueData.length - 1]?.revenue || 0) -
            (revenueData[revenueData.length - 2]?.revenue || 0)) /
            Math.max(revenueData[revenueData.length - 2]?.revenue || 1, 1)) *
          100
        : 0;

    const churnRate =
      totalSubscriptions > 0
        ? (billingEvents.filter(
            (e) => e.action === 'billing.subscription_cancelled'
          ).length /
            totalSubscriptions) *
          100
        : 0;

    const averageRevenue =
      revenueData.length > 0 ? totalRevenue / revenueData.length : 0;
    const topPerformingPeriod = revenueData.reduce(
      (max, item) => (item.revenue > max.revenue ? item : max),
      revenueData[0] || { period: 'N/A', revenue: 0 }
    ).period;

    const stats = {
      totalRevenue,
      monthlyGrowth,
      totalSubscriptions,
      churnRate,
      averageRevenue,
      topPerformingPeriod,
    };

    // Log analytics access
    await audit.log(
      auditContext,
      'analytics.revenue_accessed',
      true,
      'Analytics',
      undefined,
      'Revenue Analytics',
      {
        period,
        tenantId,
        dataPoints: revenueData.length,
      }
    );

    return NextResponse.json({
      success: true,
      data: revenueData,
      stats,
      period,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Error fetching revenue analytics:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch revenue analytics' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
