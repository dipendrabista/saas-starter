/**
 * Super Admin Individual Tenant API Route
 *
 * Handles individual tenant operations (GET, PUT, DELETE) for super admins.
 * Only accessible to users with SUPER_ADMIN role.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/super-admin/tenants/[id] - Get specific tenant
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    let decodedPayload: any;
    try {
      // For testing, decode base64 token
      decodedPayload = JSON.parse(Buffer.from(token, 'base64').toString());
    } catch (err) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Verify user is super admin
    if (decodedPayload.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden - Super admin access required' },
        { status: 403 }
      );
    }

    const { id } = params;

    const tenant = await prisma.tenant.findUnique({
      where: { id },
      include: {
        _count: {
          select: { users: true },
        },
        settings: true,
      },
    });

    if (!tenant) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
    }

    return NextResponse.json({ tenant });
  } catch (error) {
    console.error('Error fetching tenant:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tenant' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT /api/super-admin/tenants/[id] - Update tenant
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    let decodedPayload: any;
    try {
      // For testing, decode base64 token
      decodedPayload = JSON.parse(Buffer.from(token, 'base64').toString());
    } catch (err) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Verify user is super admin
    if (decodedPayload.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden - Super admin access required' },
        { status: 403 }
      );
    }

    const { id } = params;
    const body = await request.json();
    const { name, slug, subdomain, domain, subscription, isActive, settings } =
      body;

    // Check if tenant exists
    const existingTenant = await prisma.tenant.findUnique({
      where: { id },
    });

    if (!existingTenant) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
    }

    // Check for slug conflicts if slug is being updated
    if (slug && slug !== existingTenant.slug) {
      const slugExists = await prisma.tenant.findFirst({
        where: {
          slug,
          id: { not: id },
        },
      });

      if (slugExists) {
        return NextResponse.json(
          { error: 'Slug already exists' },
          { status: 409 }
        );
      }
    }

    // Update tenant
    const updatedTenant = await prisma.tenant.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(slug && { slug }),
        ...(subdomain !== undefined && { subdomain }),
        ...(domain !== undefined && { domain }),
        ...(subscription && { subscription }),
        ...(isActive !== undefined && { isActive }),
        ...(settings && { settings }),
      },
      include: {
        _count: {
          select: { users: true },
        },
      },
    });

    return NextResponse.json({
      tenant: updatedTenant,
      message: 'Tenant updated successfully',
    });
  } catch (error) {
    console.error('Error updating tenant:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to update tenant',
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE /api/super-admin/tenants/[id] - Delete tenant
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    let decodedPayload: any;
    try {
      // For testing, decode base64 token
      decodedPayload = JSON.parse(Buffer.from(token, 'base64').toString());
    } catch (err) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Verify user is super admin
    if (decodedPayload.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden - Super admin access required' },
        { status: 403 }
      );
    }

    const { id } = params;

    // Check if tenant exists
    const existingTenant = await prisma.tenant.findUnique({
      where: { id },
      include: {
        _count: {
          select: { users: true },
        },
      },
    });

    if (!existingTenant) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
    }

    // Check if tenant has users
    if (existingTenant._count.users > 0) {
      return NextResponse.json(
        {
          error:
            'Cannot delete tenant with existing users. Please remove all users first.',
        },
        { status: 409 }
      );
    }

    // Delete tenant (this will cascade delete related records)
    await prisma.tenant.delete({
      where: { id },
    });

    return NextResponse.json({
      message: 'Tenant deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting tenant:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to delete tenant',
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
