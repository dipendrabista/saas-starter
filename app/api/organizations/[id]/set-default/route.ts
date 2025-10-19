/**
 * Set Default Organization API Route
 *
 * Allows users to set an organization as their default organization
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { withAuth } from '@/lib/auth/middleware';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// PUT /api/organizations/[id]/set-default - Set organization as default
export const PUT = withAuth(
  async (request, authContext) => {
    try {
      const user = authContext.user;
      const organizationId = request.url.split('/').slice(-2, -1)[0]; // Extract ID from URL

      if (!organizationId) {
        return NextResponse.json(
          { success: false, error: 'Organization ID is required' },
          { status: 400 }
        );
      }

      // Check if organization exists and user has access
      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
      });

      if (!organization) {
        return NextResponse.json(
          { success: false, error: 'Organization not found' },
          { status: 404 }
        );
      }

      // Check if user is a member of this organization
      let isMember = false;
      try {
        if (organization.settings) {
          const settings = JSON.parse(organization.settings);
          const members = settings.members || [];
          isMember = members.some((member: any) => member.id === user.id);
        }
      } catch (error) {
        logger.error('Error parsing organization settings:', error as Error);
      }

      if (!isMember) {
        return NextResponse.json(
          {
            success: false,
            error: 'You are not a member of this organization',
          },
          { status: 403 }
        );
      }

      // First, unset all other default organizations for this user's tenant
      await prisma.organization.updateMany({
        where: {
          tenantId: user.tenantId,
          isActive: true,
        },
        data: {
          isDefault: false,
        },
      });

      // Set this organization as default
      const updatedOrganization = await prisma.organization.update({
        where: { id: organizationId },
        data: {
          isDefault: true,
        },
      });

      return NextResponse.json({
        success: true,
        data: {
          id: updatedOrganization.id,
          name: updatedOrganization.name,
          isDefault: updatedOrganization.isDefault,
        },
        message: 'Organization set as default successfully',
      });
    } catch (error: unknown) {
      logger.error('Error setting default organization:', error as Error);
      return NextResponse.json(
        { success: false, error: 'Failed to set default organization' },
        { status: 500 }
      );
    }
  },
  { requiredRole: 'USER' }
);
