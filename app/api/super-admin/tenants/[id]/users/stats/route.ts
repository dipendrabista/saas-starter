/**
 * Super Admin Tenant User Stats API Route
 *
 * Provides user statistics for a specific tenant.
 * Only accessible to users with SUPER_ADMIN role.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { jwtService } from '@/lib/auth/jwt.service';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get token from Authorization header or cookies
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

    const tenantId = params.id;

    // Get user statistics for the tenant
    const [totalUsers, activeUsers, adminUsers, regularUsers, recentUsers] =
      await Promise.all([
        prisma.user.count({ where: { tenantId } }),
        prisma.user.count({
          where: {
            tenantId,
            isActive: true,
          },
        }),
        prisma.user.count({
          where: {
            tenantId,
            role: { in: ['tenant_admin', 'super_admin'] },
          },
        }),
        prisma.user.count({
          where: {
            tenantId,
            role: 'member',
          },
        }),
        prisma.user.count({
          where: {
            tenantId,
            createdAt: {
              gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
            },
          },
        }),
      ]);

    const stats = {
      totalUsers,
      activeUsers,
      adminUsers,
      regularUsers,
      recentUsers,
    };

    return NextResponse.json(stats);
  } catch (error) {
    logger.error('Error fetching tenant user stats:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch user stats' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
