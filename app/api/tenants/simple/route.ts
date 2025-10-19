/**
 * Simple Tenants API Route
 *
 * Simplified tenant API for demo purposes
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// GET /api/tenants/simple - Get current tenant information
export async function GET(request: NextRequest) {
  try {
    // Simple authentication check - for demo purposes
    const authHeader = request.headers.get('authorization');
    const cookieHeader = request.headers.get('cookie');

    if (!authHeader && !cookieHeader) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // For demo purposes, get the first active tenant
    const tenant = await prisma.tenant.findFirst({
      where: { isActive: true },
      include: {
        _count: {
          select: {
            users: true,
            projects: true,
            organizations: true,
          },
        },
      },
    });

    if (!tenant) {
      // Create a default tenant if none exists
      const defaultTenant = await prisma.tenant.create({
        data: {
          name: 'Default Organization',
          slug: 'default',
          isActive: true,
          subscription: 'free',
          settings: {
            allowRegistration: true,
            requireEmailVerification: false,
          },
        },
        include: {
          _count: {
            select: {
              users: true,
              projects: true,
              organizations: true,
            },
          },
        },
      });

      return NextResponse.json({
        tenant: {
          id: defaultTenant.id,
          name: defaultTenant.name,
          slug: defaultTenant.slug,
          domain: defaultTenant.domain,
          subdomain: defaultTenant.subdomain,
          logo: defaultTenant.logo,
          subscription: defaultTenant.subscription,
          isActive: defaultTenant.isActive,
          trialEndsAt: defaultTenant.trialEndsAt,
          createdAt: defaultTenant.createdAt,
          updatedAt: defaultTenant.updatedAt,
        },
        stats: {
          totalUsers: defaultTenant._count.users,
          totalProjects: defaultTenant._count.projects,
          totalOrganizations: defaultTenant._count.organizations,
          activeUsers: defaultTenant._count.users,
          storageUsed: 0, // New tenant has no files yet
          apiCallsThisMonth: 0, // New tenant has no API calls yet
        },
      });
    }

    // Get some basic stats
    const activeUsers = await prisma.user.count({
      where: {
        tenantId: tenant.id,
        isActive: true,
      },
    });

    // Calculate real storage usage from files
    const storageUsed = await prisma.file.aggregate({
      where: {
        tenantId: tenant.id,
      },
      _sum: {
        size: true,
      },
    });

    // Calculate API calls this month (from audit logs)
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const apiCallsThisMonth = await prisma.auditLog.count({
      where: {
        tenantId: tenant.id,
        timestamp: {
          gte: startOfMonth,
        },
      },
    });

    return NextResponse.json({
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        domain: tenant.domain,
        subdomain: tenant.subdomain,
        logo: tenant.logo,
        subscription: tenant.subscription,
        isActive: tenant.isActive,
        trialEndsAt: tenant.trialEndsAt,
        createdAt: tenant.createdAt,
        updatedAt: tenant.updatedAt,
      },
      stats: {
        totalUsers: tenant._count.users,
        totalProjects: tenant._count.projects,
        totalOrganizations: tenant._count.organizations,
        activeUsers,
        storageUsed: storageUsed._sum.size || 0,
        apiCallsThisMonth,
      },
    });
  } catch (error) {
    logger.error('Error fetching tenant:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch tenant information' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
