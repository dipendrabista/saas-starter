/**
 * Tenant Detection API Route
 *
 * Detects user's tenant and redirects them to their tenant subdomain
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { withAuth } from '@/lib/auth/middleware';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// GET /api/auth/detect-tenant - Detect user's tenant and redirect
export const GET = withAuth(
  async (request, authContext) => {
    try {
      const user = authContext.user;

      // Only allow TENANT_ADMIN users to use this endpoint
      if (user.role !== 'tenant_admin') {
        return NextResponse.json(
          {
            success: false,
            error: 'Only admin users can use tenant detection',
          },
          { status: 403 }
        );
      }

      // Get user's tenant information
      const userWithTenant = await prisma.user.findUnique({
        where: { id: user.id },
        include: {
          tenant: {
            select: {
              id: true,
              name: true,
              subdomain: true,
              isActive: true,
            },
          },
        },
      });

      if (!userWithTenant || !userWithTenant.tenant) {
        return NextResponse.json(
          { success: false, error: 'No tenant found for user' },
          { status: 404 }
        );
      }

      if (!userWithTenant.tenant.isActive) {
        return NextResponse.json(
          { success: false, error: 'Tenant is inactive' },
          { status: 403 }
        );
      }

      // Check if user has any organizations
      const hasOrganizations = await prisma.organization.count({
        where: { tenantId: userWithTenant.tenantId },
      });

      // Generate redirect URL
      const tenantSubdomain = userWithTenant.tenant.subdomain;
      const redirectUrl =
        hasOrganizations > 0
          ? `http://${tenantSubdomain}.localhost:3000/dashboard`
          : `http://${tenantSubdomain}.localhost:3000/setup/organization`;

      return NextResponse.json({
        success: true,
        tenant: {
          id: userWithTenant.tenant.id,
          name: userWithTenant.tenant.name,
          subdomain: userWithTenant.tenant.subdomain,
        },
        redirectUrl: redirectUrl,
        hasOrganizations: hasOrganizations > 0,
        message: 'Tenant detected successfully',
      });
    } catch (error: unknown) {
      logger.error('Error detecting tenant:', error as Error);
      return NextResponse.json(
        { success: false, error: 'Failed to detect tenant' },
        { status: 500 }
      );
    }
  },
  { requiredRole: 'tenant_admin' }
);
