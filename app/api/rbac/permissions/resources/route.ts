/**
 * Get unique resources (for filter dropdown)
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { jwtService } from '@/lib/auth/jwt.service';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    // Extract token
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('access_token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get user from token
    const user = await jwtService.getUserFromToken(token);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Check if user is admin
    if (user.role !== 'tenant_admin' && user.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }

    const tenantId = user.role === 'super_admin' ? undefined : user.tenantId;

    // Build where clause
    const where: any = {
      ...(tenantId ? { OR: [{ tenantId }, { tenantId: null }] } : {}),
      isActive: true,
    };

    // Get unique resources
    const permissions = await prisma.permission.findMany({
      where,
      select: {
        resource: true,
      },
      distinct: ['resource'],
      orderBy: {
        resource: 'asc',
      },
    });

    // Format resource names for display
    const formatResourceName = (resource: string): string => {
      // Handle special cases
      const specialNames: Record<string, string> = {
        audit: 'Audit Logs',
        audit_analytics: 'Audit Analytics',
        audit_stats: 'Audit Statistics',
        user: 'User Management',
        role: 'Role Management',
        permission: 'Permission Management',
        project: 'Project Management',
        organization: 'Organization Management',
        billing: 'Billing & Payments',
        team: 'Team Management',
        file: 'File Management',
        analytics: 'Analytics & Reports',
        settings: 'Settings',
      };

      // Return special name if exists
      if (specialNames[resource]) {
        return specialNames[resource];
      }

      // Otherwise, format with title case and replace underscores
      return resource
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    };

    const resources = permissions.map((p) => ({
      value: p.resource,
      label: formatResourceName(p.resource),
    }));

    return NextResponse.json({
      success: true,
      data: resources,
    });
  } catch (error: any) {
    console.error('Failed to fetch resources:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch resources',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
