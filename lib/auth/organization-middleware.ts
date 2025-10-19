/**
 * Organization Authentication Middleware
 * 
 * Middleware for protecting organization-based routes and ensuring proper access control
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

export interface OrganizationContext {
  userId: string;
  organizationId: string;
  userRole: 'tenant_admin' | 'member';
  organization: {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
  };
}

/**
 * Extract user ID from request (JWT token, session, etc.)
 */
export async function getUserIdFromRequest(request: NextRequest): Promise<string | null> {
  // Try Bearer token first
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      // Decode JWT token and extract user ID
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.userId || payload.sub;
    } catch (error) {
      logger.error('Error decoding JWT token:', error as Error);
      return null;
    }
  }

  // Try session cookie
  const sessionCookie = request.cookies.get('session');
  if (sessionCookie) {
    try {
      const session = JSON.parse(sessionCookie.value);
      return session.userId;
    } catch (error) {
      logger.error('Error parsing session cookie:', error as Error);
      return null;
    }
  }

  return null;
}

/**
 * Get organization context for a user
 */
export async function getOrganizationContext(
  userId: string,
  organizationId: string
): Promise<OrganizationContext | null> {
  try {
    // Get user's organization membership
    const userOrg = await prisma.userOrganization.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
            isActive: true,
          },
        },
      },
    });

    if (!userOrg || !userOrg.isActive) {
      return null;
    }

    return {
      userId,
      organizationId,
      userRole: userOrg.role as 'tenant_admin' | 'member',
      organization: userOrg.organization,
    };
  } catch (error) {
    logger.error('Error getting organization context:', error as Error);
    return null;
  }
}

/**
 * Middleware to require organization access
 */
export function requireOrganizationAccess(
  handler: (request: NextRequest, context: OrganizationContext) => Promise<NextResponse>
) {
  return async (request: NextRequest, { params }: { params: { id: string } }) => {
    try {
      // Get user ID from request
      const userId = await getUserIdFromRequest(request);
      if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      // Get organization context
      const orgContext = await getOrganizationContext(userId, params.id);
      if (!orgContext) {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }

      // Check if organization is active
      if (!orgContext.organization.isActive) {
        return NextResponse.json({ error: 'Organization is inactive' }, { status: 403 });
      }

      // Call the handler with organization context
      return handler(request, orgContext);
    } catch (error) {
      logger.error('Organization middleware error:', error as Error);
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
  };
}

/**
 * Middleware to require organization owner access
 */
export function requireOrganizationOwner(
  handler: (request: NextRequest, context: OrganizationContext) => Promise<NextResponse>
) {
  return async (request: NextRequest, { params }: { params: { id: string } }) => {
    try {
      // Get user ID from request
      const userId = await getUserIdFromRequest(request);
      if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      // Get organization context
      const orgContext = await getOrganizationContext(userId, params.id);
      if (!orgContext) {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }

      // Check if user is owner
      if (orgContext.userRole !== 'tenant_admin') {
        return NextResponse.json({ error: 'Owner access required' }, { status: 403 });
      }

      // Check if organization is active
      if (!orgContext.organization.isActive) {
        return NextResponse.json({ error: 'Organization is inactive' }, { status: 403 });
      }

      // Call the handler with organization context
      return handler(request, orgContext);
    } catch (error) {
      logger.error('Organization owner middleware error:', error as Error);
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
  };
}

/**
 * Get user's organizations
 */
export async function getUserOrganizations(userId: string) {
  try {
    const userOrgs = await prisma.userOrganization.findMany({
      where: {
        userId,
        isActive: true,
      },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
            logo: true,
            isActive: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        joinedAt: 'asc',
      },
    });

    return userOrgs.map(userOrg => ({
      id: userOrg.organization.id,
      name: userOrg.organization.name,
      slug: userOrg.organization.slug,
      logo: userOrg.organization.logo,
      role: userOrg.role,
      joinedAt: userOrg.joinedAt,
      isActive: userOrg.organization.isActive,
      createdAt: userOrg.organization.createdAt,
    }));
  } catch (error) {
    logger.error('Error getting user organizations:', error as Error);
    return [];
  }
}

/**
 * Check if user has access to organization
 */
export async function hasOrganizationAccess(
  userId: string,
  organizationId: string
): Promise<boolean> {
  try {
    const userOrg = await prisma.userOrganization.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    return !!userOrg && userOrg.isActive;
  } catch (error) {
    logger.error('Error checking organization access:', error as Error);
    return false;
  }
}

/**
 * Check if user is organization owner
 */
export async function isOrganizationOwner(
  userId: string,
  organizationId: string
): Promise<boolean> {
  try {
    const userOrg = await prisma.userOrganization.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    return !!userOrg && userOrg.isActive && userOrg.role === 'tenant_admin';
  } catch (error) {
    logger.error('Error checking organization ownership:', error as Error);
    return false;
  }
}

/**
 * Get current user's active organization (for organization switching)
 */
export async function getCurrentOrganization(userId: string): Promise<string | null> {
  try {
    // This could be stored in user preferences or session
    // For now, we'll return the first organization the user joined
    const userOrg = await prisma.userOrganization.findFirst({
      where: {
        userId,
        isActive: true,
      },
      orderBy: {
        joinedAt: 'asc',
      },
    });

    return userOrg?.organizationId || null;
  } catch (error) {
    logger.error('Error getting current organization:', error as Error);
    return null;
  }
}

/**
 * Set user's current organization
 */
export async function setCurrentOrganization(
  userId: string,
  organizationId: string
): Promise<boolean> {
  try {
    // Check if user has access to this organization
    const hasAccess = await hasOrganizationAccess(userId, organizationId);
    if (!hasAccess) {
      return false;
    }

    // Store in user preferences or session
    // For now, we'll just return true as this would typically be handled by the frontend
    return true;
  } catch (error) {
    logger.error('Error setting current organization:', error as Error);
    return false;
  }
}
