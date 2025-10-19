/**
 * API Route: Get available roles for organization invites
 * GET /api/organizations/[id]/invite-roles
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const organizationId = params.id;

    // Get available roles for organization invites
    // These are roles that can be assigned at the organization level
    const availableRoles = await prisma.role.findMany({
      where: {
        // Only include roles that are appropriate for organization-level assignments
        slug: {
          in: [
            'organization_manager',
            'member', 
            'viewer',
            'guest'
          ]
        },
        // Include active roles (both system and non-system)
        isActive: true
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true
      },
      orderBy: {
        name: 'asc'
      }
    });


    return NextResponse.json({
      success: true,
      roles: availableRoles
    });

  } catch (error: unknown) {
    logger.error('Error fetching organization invite roles:', error as Error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch available roles' 
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
