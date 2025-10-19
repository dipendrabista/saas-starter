/**
 * Get unique resources (for filter dropdown)
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { jwtService } from '@/lib/auth/jwt.service';
import { userHasPermission } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';
import React from 'react';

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

    // ✅ Database-driven: Check permissions
    const hasPermission = await userHasPermission(user.id, 'permission:read');
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to view permissions' },
        { status: 403 }
      );
    }

    const isSuperAdmin = await userHasPermission(user.id, 'admin:super_access');
    const tenantId = isSuperAdmin ? undefined : user.tenantId;

    // Build where clause
    const where: React.FormEvent = {
      ...(tenantId ? { OR: [{ tenantId }, { tenantId: null }] } : {}),
      isActive: true,
    };

    // Filter out Super Admin specific permissions for non-Super Admin users
    if (!isSuperAdmin) {
      where.NOT = {
        OR: [
          // Super Admin specific permissions
          { resource: 'super_admin' },
          { name: { contains: 'super_admin' } },
          { action: { contains: 'super_admin' } },
          // Admin super access permission
          { name: 'Admin: Super Access' },
          { resource: 'admin', action: 'super_access' },
          // Dashboard super admin permission
          { name: 'Dashboard: View Super Admin' },
          { resource: 'dashboard', action: 'view_super_admin' },
          // Audit permissions for Super Admin only
          { name: 'View All Tenant Audit Logs' },
          { name: 'View Tenant Comparison' },
          { name: 'View Platform-Wide Analytics' },
          // RBAC Advanced permissions for Super Admin only
          { name: 'Rbac Advanced: Manage System Roles' },
          { name: 'Rbac Role: Create System Role' },
          // Tenant Management Super Admin permissions
          { name: 'Tenant Management: Impersonate Tenant' },
          // Additional Super Admin specific resources
          { resource: 'audit', action: 'view_all_tenants' },
          { resource: 'audit_analytics', action: 'view_tenant_comparison' },
          { resource: 'audit_analytics', action: 'view_platform_wide' },
          { resource: 'rbac_advanced', action: 'manage_system_roles' },
          { resource: 'rbac_role', action: 'create_system_role' },
          { resource: 'tenant_management', action: 'impersonate_tenant' },
        ],
      };
    }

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
  } catch (error: unknown) {
    logger.error('Failed to fetch resources:', error as Error);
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
