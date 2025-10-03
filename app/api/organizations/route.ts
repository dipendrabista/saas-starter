/**
 * Organization API Routes
 *
 * Handles organization CRUD operations
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/organizations - Get user's organizations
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

    // Get the current logged-in user (for demo purposes, get admin user)
    // In a real app, this would come from JWT token or session
    const user = await prisma.user.findFirst({
      where: {
        isActive: true,
        email: 'admin@example.com', // Get the admin user specifically
      },
    });

    if (!user) {
      return NextResponse.json({
        success: true,
        data: [],
        message: 'No user found. Please sign up first.',
      });
    }

    // Try to fetch from database first
    try {
      const organizations = await prisma.organization.findMany({
        where: {
          // For now, get all organizations (in real app, filter by user)
          isActive: true,
        },
      });

      // Format the organizations
      const formattedOrganizations = organizations.map((org) => ({
        id: org.id,
        name: org.name,
        description: org.description,
        logo: null, // TODO: Add logo field support
        website: null, // TODO: Add website field support
        slug: org.slug,
        isActive: org.isActive,
        createdAt: org.createdAt,
        updatedAt: org.updatedAt,
        members: [], // TODO: Get members from organization settings
        pendingInvites: [],
      }));

      return NextResponse.json({
        success: true,
        data: formattedOrganizations,
        message:
          organizations.length > 0
            ? 'Organizations fetched from database!'
            : 'No organizations found. Create your first organization!',
      });
    } catch (dbError) {
      console.error('Database error, returning empty array:', dbError);

      // Fallback to empty array if database fails
      return NextResponse.json({
        success: true,
        data: [],
        message:
          'No organizations found. Create your first organization! (Database not ready)',
      });
    }
  } catch (error) {
    console.error('Error fetching organizations:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch organizations' },
      { status: 500 }
    );
  }
}

// POST /api/organizations - Create new organization
export async function POST(request: NextRequest) {
  try {
    // Simple authentication check
    const authHeader = request.headers.get('authorization');
    const cookieHeader = request.headers.get('cookie');

    if (!authHeader && !cookieHeader) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    let body: any = {};

    // Check content type to determine how to parse the body
    const contentType = request.headers.get('content-type');
    console.log('Content-Type:', contentType);

    if (contentType?.includes('application/json')) {
      try {
        body = await request.json();
      } catch (error) {
        console.error('JSON parsing error:', error);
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
        console.error('FormData parsing error:', error);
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

    // Debug: Log the parsed body
    console.log('Parsed body:', body);

    // Validate required fields
    if (!body || !body.name) {
      return NextResponse.json(
        { success: false, error: 'Organization name is required' },
        { status: 400 }
      );
    }

    // Get the current logged-in user (for demo purposes, get admin user)
    // In a real app, this would come from JWT token or session
    const user = await prisma.user.findFirst({
      where: {
        isActive: true,
        email: 'admin@example.com', // Get the admin user specifically
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'No user found. Please sign up first.' },
        { status: 400 }
      );
    }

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
        { success: false, error: 'Organization with this name already exists' },
        { status: 400 }
      );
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

      // Create organization in database
      const organization = await prisma.organization.create({
        data: {
          name: body.name,
          description: body.description || '',
          slug: slug,
          projectId: project.id,
          tenantId: user.tenantId || null,
        },
      });

      // TODO: Add user as owner when UserOrganization model is properly set up
      // For now, we'll store the owner in the organization settings
      try {
        const ownerData = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: 'OWNER',
          joinedAt: new Date().toISOString(),
        };

        await prisma.organization.update({
          where: { id: organization.id },
          data: {
            settings: JSON.stringify({
              members: [ownerData],
              pendingInvites: [],
            }),
          },
        });
        console.log('User added as organization owner in settings');
      } catch (settingsError) {
        console.error('Failed to update organization settings:', settingsError);
        // Continue without failing the entire operation
      }

      // Return the created organization
      return NextResponse.json({
        success: true,
        data: {
          id: organization.id,
          name: organization.name,
          description: organization.description,
          logo: null, // TODO: Add logo field support
          website: null, // TODO: Add website field support
          slug: organization.slug,
          isActive: organization.isActive,
          createdAt: organization.createdAt,
          updatedAt: organization.updatedAt,
          members: [
            {
              id: user.id,
              name: user.name || 'Demo User',
              email: user.email,
              role: 'OWNER',
              joinedAt: new Date().toISOString(),
            },
          ],
          pendingInvites: [],
        },
        message: 'Organization created successfully in database!',
      });
    } catch (dbError: any) {
      console.error('Database error, falling back to mock data:', dbError);
      console.error('Database error details:', {
        message: dbError.message,
        code: dbError.code,
        stack: dbError.stack,
      });

      // Fallback to mock data if database fails
      const mockOrganization = {
        id: 'mock-org-' + Date.now(),
        name: body.name,
        description: body.description || '',
        logo: body.logo || null,
        website: body.website || null,
        slug: slug,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        members: [
          {
            id: user.id,
            name: user.name || 'Demo User',
            email: user.email,
            role: 'OWNER',
            joinedAt: new Date().toISOString(),
          },
        ],
        pendingInvites: [],
      };

      return NextResponse.json({
        success: true,
        data: mockOrganization,
        message:
          'Organization created successfully (demo mode - database not ready)',
      });
    }
  } catch (error: any) {
    console.error('Error creating organization:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create organization' },
      { status: 500 }
    );
  }
}
