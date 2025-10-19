/**
 * Organization API Routes
 *
 * Handles organization CRUD operations
 *
 * @swagger
 * /api/organizations:
 *   get:
 *     summary: Get user's organizations
 *     description: Retrieve all organizations that the authenticated user has access to
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Organizations retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 organizations:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Organization'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   post:
 *     summary: Create new organization
 *     description: Create a new organization within the user's tenant
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: Organization name
 *                 example: Engineering Team
 *               description:
 *                 type: string
 *                 description: Organization description
 *                 example: Main engineering organization
 *               logo:
 *                 type: string
 *                 description: Organization logo URL
 *                 example: https://example.com/logo.png
 *               website:
 *                 type: string
 *                 description: Organization website
 *                 example: https://engineering.example.com
 *     responses:
 *       201:
 *         description: Organization created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 organization:
 *                   $ref: '#/components/schemas/Organization'
 *                 message:
 *                   type: string
 *                   example: Organization created successfully
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { withAuth } from '@/lib/auth/middleware';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// GET /api/organizations - Get user's organizations
export const GET = withAuth(
  async (request, authContext) => {
    try {
      const user = authContext.user;

      // Get organizations where user is a member
      // First, get all organizations for the user's tenant
      const organizations = await prisma.organization.findMany({
        where: {
          isActive: true,
          tenantId: user.tenantId, // Get organizations for user's tenant
        },
        orderBy: [
          { isDefault: 'desc' }, // Default organization first
          { createdAt: 'asc' }, // Then by creation date
        ],
      });

      // Filter organizations where user is actually a member
      const userOrganizations = organizations.filter((org) => {
        try {
          if (org.settings) {
            const settings = JSON.parse(org.settings);
            const members = settings.members || [];
            const isMember = members.some(
              (member: any) => member.id === user.id
            );
            logger.info(`Organization ${org.name} (${org.id}):`, {
              userId: user.id,
              members: members.map((m: any) => ({ id: m.id, email: m.email })),
              isMember: isMember,
            });
            return isMember;
          }
        } catch (error) {
          logger.error('Error parsing organization settings:', error as Error);
        }
        return false;
      });

      logger.info('Organizations API - Filtered results:', {
        totalOrganizations: organizations.length,
        userOrganizations: userOrganizations.length,
        userId: user.id,
        tenantId: user.tenantId,
      });

      // Format the organizations with user role and joined date
      const formattedOrganizations = userOrganizations.map((org) => {
        let userRole = 'member';
        let joinedAt = org.createdAt.toISOString();

        // Parse organization settings to get user's role and joined date
        try {
          if (org.settings) {
            const settings = JSON.parse(org.settings);
            const members = settings.members || [];
            const userMember = members.find(
              (member: any) => member.id === user.id
            );

            if (userMember) {
              userRole = userMember.role || 'member';
              joinedAt = userMember.joinedAt || org.createdAt.toISOString();
            }
          }
        } catch (error) {
          logger.error('Error parsing organization settings:', error as Error);
        }

        // Parse organization settings to get members and pending invites
        let members = [];
        let pendingInvites = [];

        try {
          if (org.settings) {
            const settings = JSON.parse(org.settings);
            members = settings.members || [];
            pendingInvites = settings.pendingInvites || [];

            logger.info(`Organization ${org.name} settings parsed:`, {
              orgId: org.id,
              settings: settings,
              membersCount: members.length,
              members: members,
              pendingInvitesCount: pendingInvites.length,
            });
          } else {
            logger.info(`Organization ${org.name} has no settings:`, {
              orgId: org.id,
              settings: org.settings,
            });
          }
        } catch (error) {
          logger.error(
            'Error parsing organization settings for members:',
            error
          );
        }

        return {
          id: org.id,
          name: org.name,
          description: org.description,
          logo: org.logo,
          website: org.website,
          slug: org.slug,
          isActive: org.isActive,
          isDefault: org.isDefault,
          createdAt: org.createdAt.toISOString(),
          updatedAt: org.updatedAt.toISOString(),
          role: userRole,
          joinedAt: joinedAt,
          members: members,
          pendingInvites: pendingInvites,
        };
      });

      // Debug logging
      logger.info('Organizations API - Returning data:', {
        count: formattedOrganizations.length,
        organizations: formattedOrganizations.map((org) => ({
          id: org.id,
          name: org.name,
          membersCount: org.members?.length || 0,
          pendingInvitesCount: org.pendingInvites?.length || 0,
          members: org.members || [],
          pendingInvites: org.pendingInvites || [],
        })),
      });

      return NextResponse.json({
        success: true,
        data: formattedOrganizations,
        message:
          userOrganizations.length > 0
            ? 'Organizations fetched successfully!'
            : 'No organizations found. Create your first organization!',
      });
    } catch (error: unknown) {
      logger.error('Error fetching organizations:', error as Error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch organizations' },
        { status: 500 }
      );
    }
  },
  { requiredRole: 'USER' }
);

// POST /api/organizations - Create new organization
export const POST = withAuth(
  async (request, authContext) => {
    try {
      const user = authContext.user;

      let body: unknown = {};

      // Check content type to determine how to parse the body
      const contentType = request.headers.get('content-type');

      if (contentType?.includes('application/json')) {
        try {
          body = await request.json();
        } catch (error) {
          logger.error('JSON parsing error:', error as Error);
          return NextResponse.json(
            { success: false, error: 'Invalid JSON in request body' },
            { status: 400 }
          );
        }
      } else if (contentType?.includes('multipart/form-data')) {
        try {
          const formData = await request.formData();
          body = {
            name: formData.get('name'),
            description: formData.get('description'),
            website: formData.get('website'),
            logo: formData.get('logo'),
          };
        } catch (error) {
          logger.error('FormData parsing error:', error as Error);
          return NextResponse.json(
            { success: false, error: 'Invalid form data' },
            { status: 400 }
          );
        }
      } else {
        return NextResponse.json(
          { success: false, error: 'Unsupported content type' },
          { status: 400 }
        );
      }

      // Validate required fields
      if (!body || !body.name) {
        return NextResponse.json(
          { success: false, error: 'Organization name is required' },
          { status: 400 }
        );
      }

      // User is already authenticated via middleware

      // Generate slug from name
      const slug = body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      // Check if slug already exists
      const existingOrg = await prisma.organization.findUnique({
        where: { slug },
      });

      if (existingOrg) {
        return NextResponse.json(
          {
            success: false,
            error: 'Organization with this name already exists',
          },
          { status: 400 }
        );
      }

      // Validate domain/subdomain uniqueness if provided
      if (body.domain) {
        const existingDomain = await prisma.organization.findUnique({
          where: { domain: body.domain },
        });
        if (existingDomain) {
          return NextResponse.json(
            { success: false, error: 'Domain already in use' },
            { status: 400 }
          );
        }
      }

      if (body.subdomain) {
        const existingSubdomain = await prisma.organization.findUnique({
          where: { subdomain: body.subdomain },
        });
        if (existingSubdomain) {
          return NextResponse.json(
            { success: false, error: 'Subdomain already in use' },
            { status: 400 }
          );
        }
      }

      // Try to save to database first
      try {
        // Get or create a default project
        let project = await prisma.project.findFirst({
          where: { name: 'Default Project' },
        });

        if (!project) {
          project = await prisma.project.create({
            data: {
              name: 'Default Project',
              description: 'Default project for organizations',
              slug: 'default-project',
              tenantId: user.tenantId || null,
            },
          });
        }

        // Check if this is the user's first organization
        const existingOrganizations = await prisma.organization.count({
          where: {
            tenantId: user.tenantId,
            isActive: true,
          },
        });

        const isFirstOrganization = existingOrganizations === 0;

        // Create organization in database
        const organization = await prisma.organization.create({
          data: {
            name: body.name,
            description: body.description || '',
            slug: slug,
            logo: body.logo || null,
            website: body.website || null,
            domain: body.domain || null,
            subdomain: body.subdomain || null,
            projectId: project.id,
            tenantId: user.tenantId || null,
            isDefault: isFirstOrganization, // Set as default if it's the first organization
          },
        });

        // Add user as owner in organization settings
        const ownerInfo = {
          id: currentUser.id,
          email: currentUser.email,
          name: currentUser.name,
          role: 'owner',
          joinedAt: new Date().toISOString()
        };
        // For now, we'll store the owner in the organization settings
        try {
          const ownerData = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: 'tenant_admin',
            joinedAt: new Date().toISOString(),
          };

          const settingsData = {
            members: [ownerData],
            pendingInvites: [],
          };

          await prisma.organization.update({
            where: { id: organization.id },
            data: {
              settings: JSON.stringify(settingsData),
            },
          });

          // Verify the settings were saved
          const updatedOrg = await prisma.organization.findUnique({
            where: { id: organization.id },
            select: { settings: true },
          });

          logger.info('Organization creation - Settings verification:', {
            orgId: organization.id,
            orgName: organization.name,
            settingsSaved: updatedOrg?.settings,
            settingsParsed: updatedOrg?.settings
              ? JSON.parse(updatedOrg.settings)
              : null,
          });
        } catch (settingsError) {
          logger.error(
            'Failed to update organization settings:',
            settingsError
          );
          // Continue without failing the entire operation
        }

        // Return the created organization
        return NextResponse.json({
          success: true,
          data: {
            id: organization.id,
            name: organization.name,
            description: organization.description,
            logo: organization.logo,
            website: organization.website,
            domain: organization.domain,
            subdomain: organization.subdomain,
            slug: organization.slug,
            isActive: organization.isActive,
            createdAt: organization.createdAt,
            updatedAt: organization.updatedAt,
            members: [
              {
                id: user.id,
                name: user.name || user.email.split('@')[0],
                email: user.email,
                role: 'tenant_admin',
                joinedAt: new Date().toISOString(),
              },
            ],
            pendingInvites: [],
          },
          message: 'Organization created successfully in database!',
        });
      } catch (dbError: any) {
        logger.error('Database error:', dbError);
        logger.error('Database error details:', {
          message: dbError.message,
          code: dbError.code,
          stack: dbError.stack,
        });

        return NextResponse.json(
          {
            success: false,
            error: 'Failed to create organization in database',
          },
          { status: 500 }
        );
      }
    } catch (error: unknown) {
      logger.error('Error creating organization:', error as Error);
      return NextResponse.json(
        { success: false, error: 'Failed to create organization' },
        { status: 500 }
      );
    }
  },
  { requiredRole: 'USER' }
);
