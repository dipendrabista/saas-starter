import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/middleware';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  return withAuth(request, async (user) => {
    try {
      // Get user with tenant information
      const userWithTenant = await prisma.user.findUnique({
        where: { id: user.id },
        include: {
          tenant: {
            select: {
              id: true,
              name: true,
              subdomain: true,
              createdAt: true,
            },
          },
        },
      });

      if (!userWithTenant) {
        return NextResponse.json(
          { success: false, error: 'User not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        user: {
          id: userWithTenant.id,
          email: userWithTenant.email,
          name: userWithTenant.name,
          role: userWithTenant.role,
          tenantId: userWithTenant.tenantId,
          tenant: userWithTenant.tenant,
        },
        debug: {
          host: request.headers.get('host'),
          isMainDomain: request.headers.get('host') === 'localhost:3000' || request.headers.get('host') === '127.0.0.1:3000',
          userAgent: request.headers.get('user-agent'),
        },
      });
    } catch (error) {
      logger.error('Debug user info error:', error as Error);
      return NextResponse.json(
        { success: false, error: 'Internal server error' },
        { status: 500 }
      );
    }
  });
}
