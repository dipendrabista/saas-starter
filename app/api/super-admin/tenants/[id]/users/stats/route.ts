/**
 * Super Admin Tenant User Stats API Route
 *
 * Provides user statistics for a specific tenant.
 * Only accessible to users with SUPER_ADMIN role.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
            role: { in: ['ADMIN', 'SUPER_ADMIN'] },
          },
        }),
        prisma.user.count({
          where: {
            tenantId,
            role: 'USER',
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
    console.error('Error fetching tenant user stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user stats' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
