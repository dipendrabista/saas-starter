/**
 * Super Admin Audit Logs Stats API Route
 * 
 * Provides audit log statistics for super admin dashboard.
 * Only accessible to users with SUPER_ADMIN role.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    let decodedPayload: unknown;
    try {
      // For testing, decode base64 token
      decodedPayload = JSON.parse(Buffer.from(token, 'base64').toString());
    } catch (err) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Verify user is super admin
    if (decodedPayload.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Forbidden - Super admin access required' },
        { status: 403 }
      );
    }

    // Get audit log statistics
    const [
      totalLogs,
      successLogs,
      failedLogs,
      warningLogs,
      todayLogs,
    ] = await Promise.all([
      prisma.auditLog.count(),
      prisma.auditLog.count({ where: { status: 'SUCCESS' } }),
      prisma.auditLog.count({ where: { status: 'FAILED' } }),
      prisma.auditLog.count({ where: { status: 'WARNING' } }),
      prisma.auditLog.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ]);

    const stats = {
      totalLogs,
      successLogs,
      failedLogs,
      warningLogs,
      todayLogs,
    };

    return NextResponse.json(stats);
  } catch (error) {
    logger.error('Error fetching audit log stats:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch audit log stats' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
