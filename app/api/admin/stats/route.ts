/**
 * Admin Statistics API Route
 *
 * Provides real-time statistics for the admin dashboard
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { withAuth } from '@/lib/auth/middleware';

const prisma = new PrismaClient();

// GET /api/admin/stats - Get admin dashboard statistics
export const GET = withAuth(
  async (request, authContext) => {
    try {
      const user = authContext.user;

      // Check if user has admin privileges
      if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
        return NextResponse.json(
          { success: false, error: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      // Get user statistics
      const totalUsers = await prisma.user.count();
      const activeUsers = await prisma.user.count({
        where: { isActive: true },
      });

      // Get role statistics
      const totalRoles = await prisma.role.count();

      // Get permission statistics
      const totalPermissions = await prisma.permission.count();

      // Get project/organization statistics
      const totalProjects = await prisma.organization.count({
        where: { isActive: true },
      });

      // Get tenant statistics
      const totalTenants = await prisma.tenant.count();
      const activeTenants = await prisma.tenant.count({
        where: { isActive: true },
      });

      // Calculate system health based on actual metrics
      const userGrowthRate = await calculateUserGrowthRate();
      const tenantGrowthRate = await calculateTenantGrowthRate();
      
      let systemHealth = 'healthy';
      if (userGrowthRate < 0 || tenantGrowthRate < 0) {
        systemHealth = 'warning';
      }
      if (totalUsers === 0 || totalTenants === 0) {
        systemHealth = 'critical';
      }

      // Get recent activity (last 10 activities)
      const recentActivity = await getRecentActivity();

      const stats = {
        totalUsers,
        activeUsers,
        totalRoles,
        totalPermissions,
        totalProjects,
        totalTenants,
        activeTenants,
        userGrowthRate,
        tenantGrowthRate,
        systemHealth,
      };

      return NextResponse.json({
        success: true,
        data: stats,
        recentActivity,
        message: 'Admin statistics retrieved successfully',
      });
    } catch (error: any) {
      console.error('Error fetching admin stats:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch admin statistics' },
        { status: 500 }
      );
    }
  },
  { requiredRole: 'ADMIN' }
);

// Helper function to calculate user growth rate
async function calculateUserGrowthRate(): Promise<number> {
  try {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, now.getDate());

    const usersLastMonth = await prisma.user.count({
      where: {
        createdAt: {
          gte: lastMonth,
          lt: now,
        },
      },
    });

    const usersTwoMonthsAgo = await prisma.user.count({
      where: {
        createdAt: {
          gte: twoMonthsAgo,
          lt: lastMonth,
        },
      },
    });

    if (usersTwoMonthsAgo === 0) {
      return usersLastMonth > 0 ? 100 : 0;
    }

    return ((usersLastMonth - usersTwoMonthsAgo) / usersTwoMonthsAgo) * 100;
  } catch (error) {
    console.error('Error calculating user growth rate:', error);
    return 0;
  }
}

// Helper function to calculate tenant growth rate
async function calculateTenantGrowthRate(): Promise<number> {
  try {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, now.getDate());

    const tenantsLastMonth = await prisma.tenant.count({
      where: {
        createdAt: {
          gte: lastMonth,
          lt: now,
        },
      },
    });

    const tenantsTwoMonthsAgo = await prisma.tenant.count({
      where: {
        createdAt: {
          gte: twoMonthsAgo,
          lt: lastMonth,
        },
      },
    });

    if (tenantsTwoMonthsAgo === 0) {
      return tenantsLastMonth > 0 ? 100 : 0;
    }

    return ((tenantsLastMonth - tenantsTwoMonthsAgo) / tenantsTwoMonthsAgo) * 100;
  } catch (error) {
    console.error('Error calculating tenant growth rate:', error);
    return 0;
  }
}

// Helper function to get recent activity
async function getRecentActivity(): Promise<any[]> {
  try {
    // Get recent user registrations
    const recentUsers = await prisma.user.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    // Get recent tenant creations
    const recentTenants = await prisma.tenant.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        createdAt: true,
      },
    });

    // Get recent organization creations
    const recentOrganizations = await prisma.organization.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        createdAt: true,
      },
    });

    // Format activities
    const activities = [];

    // Add user activities
    recentUsers.forEach((user) => {
      activities.push({
        id: `user-${user.id}`,
        action: 'User registered',
        user: user.email,
        time: formatTimeAgo(user.createdAt),
        type: 'success',
        timestamp: user.createdAt,
      });
    });

    // Add tenant activities
    recentTenants.forEach((tenant) => {
      activities.push({
        id: `tenant-${tenant.id}`,
        action: 'Tenant created',
        user: tenant.name,
        time: formatTimeAgo(tenant.createdAt),
        type: 'info',
        timestamp: tenant.createdAt,
      });
    });

    // Add organization activities
    recentOrganizations.forEach((org) => {
      activities.push({
        id: `org-${org.id}`,
        action: 'Organization created',
        user: org.name,
        time: formatTimeAgo(org.createdAt),
        type: 'info',
        timestamp: org.createdAt,
      });
    });

    // Sort by timestamp and return top 10
    return activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    return [];
  }
}

// Helper function to format time ago
function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime())) / 1000;

  if (diffInSeconds < 60) {
    return 'Just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }
}
