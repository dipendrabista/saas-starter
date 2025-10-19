/**
 * Super Admin Stats API Route
 *
 * Provides system-wide statistics for super admin dashboard.
 * Only accessible to users with SUPER_ADMIN role.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { jwtService } from '@/lib/auth/jwt.service';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Extract token from Authorization header or cookies
    const authHeader = request.headers.get('authorization');
    let token = authHeader?.replace('Bearer ', '');

    // If no token in header, try cookies
    if (!token) {
      token = request.cookies.get('access_token')?.value;
    }

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Verify token using JWT service
    const user = await jwtService.getUserFromToken(token);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Verify user is super admin
    if (user.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Forbidden - Super admin access required' },
        { status: 403 }
      );
    }

    // Get system-wide statistics from database
    const [
      totalTenants,
      activeTenants,
      inactiveTenants,
      totalUsers,
      activeUsers,
      totalAdmins,
      totalSuperAdmins,
      recentTenants,
      totalSubscriptions,
      usersByRole,
      tenantsBySubscription,
    ] = await Promise.all([
      // Tenant stats
      prisma.tenant.count(),
      prisma.tenant.count({ where: { isActive: true } }),
      prisma.tenant.count({ where: { isActive: false } }),

      // User stats
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.user.count({ where: { role: 'tenant_admin' } }),
      prisma.user.count({ where: { role: 'super_admin' } }),

      // Recent tenants with user count
      prisma.tenant.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { users: true },
          },
        },
      }),

      // Subscription stats
      prisma.subscription.count(),

      // Users grouped by role
      prisma.user.groupBy({
        by: ['role'],
        _count: {
          role: true,
        },
      }),

      // Tenants grouped by subscription
      prisma.tenant.groupBy({
        by: ['subscription'],
        _count: {
          subscription: true,
        },
      }),
    ]);

    // Format recent tenants
    const formattedTenants = recentTenants.map((tenant) => ({
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      subdomain: tenant.subdomain,
      domain: tenant.domain,
      subscription: tenant.subscription,
      isActive: tenant.isActive,
      createdAt: tenant.createdAt.toISOString(),
      userCount: tenant._count.users,
      lastActivity: tenant.updatedAt.toISOString(),
    }));

    // Format role distribution
    const roleDistribution = usersByRole.map((item) => ({
      role: item.role,
      count: item._count.role,
    }));

    // Format subscription distribution
    const subscriptionDistribution = tenantsBySubscription.map((item) => ({
      plan: item.subscription,
      count: item._count.subscription,
    }));

    // Calculate revenue (based on database pricing plans)
    const pricingPlans = await prisma.pricingPlan.findMany({
      where: { isActive: true },
      select: { id: true, price: true, billingPeriod: true }
    });

    const planPrices = pricingPlans.reduce((acc, plan) => {
      acc[plan.id.toUpperCase()] = plan.price;
      return acc;
    }, {} as Record<string, number>);

    const monthlyRecurringRevenue = tenantsBySubscription.reduce(
      (total, item) => {
        const price = planPrices[item.subscription] || 0;
        return total + price * item._count.subscription;
      },
      0
    );

    // Estimate total revenue (MRR * average months - simplified)
    const totalRevenue = monthlyRecurringRevenue * 12;

    // Mock failed payments count (would come from Stripe/payment provider in production)
    const failedPayments = Math.floor(totalTenants * 0.05); // Assume 5% failure rate

    // Compile comprehensive stats
    const stats = {
      // Tenant Statistics
      totalTenants,
      activeTenants,
      inactiveTenants,

      // User Statistics
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      totalAdmins,
      totalSuperAdmins,
      totalRegularUsers: totalUsers - totalAdmins - totalSuperAdmins,

      // Subscription Statistics
      totalSubscriptions,

      // Revenue Statistics
      monthlyRecurringRevenue,
      totalRevenue,
      failedPayments,

      // Distributions
      roleDistribution,
      subscriptionDistribution,

      // Recent Activity
      recentTenants: formattedTenants,

      // Calculated Metrics
      averageUsersPerTenant:
        totalTenants > 0 ? (totalUsers / totalTenants).toFixed(2) : 0,
      tenantGrowthRate: 0, // Can be calculated based on historical data
    };

    return NextResponse.json(stats);
  } catch (error) {
    logger.error('Error fetching super admin stats:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
