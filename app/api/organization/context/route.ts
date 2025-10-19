import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// GET /api/organization/context - Get organization context by subdomain
export async function GET(request: NextRequest) {
  try {
    // Get subdomain from headers (set by middleware)
    const subdomain = request.headers.get('x-subdomain');
    
    if (!subdomain) {
      return NextResponse.json(
        { success: false, error: 'No subdomain provided' },
        { status: 400 }
      );
    }

    // Find organization by subdomain
    const organization = await prisma.organization.findUnique({
      where: { subdomain },
      include: {
        tenant: true,
      },
    });

    if (!organization) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Organization not found',
          message: `No organization found for subdomain: ${subdomain}` 
        },
        { status: 404 }
      );
    }

    if (!organization.isActive) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Organization inactive',
          message: `Organization ${organization.name} is not active` 
        },
        { status: 403 }
      );
    }

    // Return organization context
    return NextResponse.json({
      success: true,
      data: {
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
        domain: organization.domain,
        subdomain: organization.subdomain,
        logo: organization.logo,
        website: organization.website,
        description: organization.description,
        isActive: organization.isActive,
        tenantId: organization.tenantId,
        tenant: organization.tenant ? {
          id: organization.tenant.id,
          name: organization.tenant.name,
          slug: organization.tenant.slug,
          domain: organization.tenant.domain,
        } : null,
        createdAt: organization.createdAt,
        updatedAt: organization.updatedAt,
      },
      message: 'Organization context loaded successfully',
    });
  } catch (error) {
    logger.error('Error fetching organization context:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch organization context' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
