/**
 * API Route: Get available roles for organization invites
 * GET /api/organizations/[id]/invite-roles
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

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

  } catch (error: any) {
    console.error('Error fetching organization invite roles:', error);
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
