/**
 * Super Admin Stats API Route
 *
 * Provides system-wide statistics for super admin dashboard.
 * Only accessible to users with SUPER_ADMIN role.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    let decodedPayload: any;
    try {
      // For testing, decode base64 token
      decodedPayload = JSON.parse(Buffer.from(token, 'base64').toString());
    } catch (err) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Verify user is super admin
    if (decodedPayload.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden - Super admin access required' },
        { status: 403 }
      );
    }

    // Get system-wide statistics
    const [
      totalTenants,
      activeTenants,
      totalUsers,
      recentTenants,
      totalRevenue,
    ] = await Promise.all([
      prisma.tenant.count(),
      prisma.tenant.count({ where: { isActive: true } }),
      prisma.user.count(),
      prisma.tenant.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { users: true },
          },
        },
      }),
      // Calculate total revenue (mock data for now)
      Promise.resolve(12500), // This would be calculated from actual Stripe data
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

    const stats = {
      totalTenants,
      activeTenants,
      totalUsers,
      totalRevenue,
      recentTenants: formattedTenants,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching super admin stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
