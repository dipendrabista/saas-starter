/**
 * Super Admin - Tenant Settings API Route
 * 
 * API route for managing tenant-specific settings.
 * Supports GET and PUT operations for tenant configuration.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// Validation schemas
const updateSettingsSchema = z.object({
  settings: z.record(z.any()).optional(),
  subscription: z.string().optional(),
  trialEndsAt: z.string().datetime().nullable().optional(),
  isActive: z.boolean().optional(),
});

const tenantIdSchema = z.object({
  id: z.string().uuid(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = tenantIdSchema.parse({ id: params.id });

    // Check if tenant exists
    const tenant = await prisma.tenant.findUnique({
      where: { id },
      include: {
        settings: true,
      },
    });

    if (!tenant) {
      return NextResponse.json(
        { error: 'Tenant not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        domain: tenant.domain,
        subdomain: tenant.subdomain,
        isActive: tenant.isActive,
        subscription: tenant.subscription,
        trialEndsAt: tenant.trialEndsAt,
        settings: tenant.settings,
        createdAt: tenant.createdAt,
        updatedAt: tenant.updatedAt,
      }
    });
  } catch (error) {
    logger.error('Error fetching tenant settings:', error as Error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch tenant settings' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = tenantIdSchema.parse({ id: params.id });
    const body = await request.json();
    const updateData = updateSettingsSchema.parse(body);

    // Check if tenant exists
    const existingTenant = await prisma.tenant.findUnique({
      where: { id },
      include: {
        settings: true,
      },
    });

    if (!existingTenant) {
      return NextResponse.json(
        { error: 'Tenant not found' },
        { status: 404 }
      );
    }

    // Update tenant settings
    const updatedTenant = await prisma.tenant.update({
      where: { id },
      data: {
        ...updateData,
        updatedAt: new Date(),
      },
      include: {
        settings: true,
      },
    });

    return NextResponse.json({ 
      tenant: {
        id: updatedTenant.id,
        name: updatedTenant.name,
        slug: updatedTenant.slug,
        domain: updatedTenant.domain,
        subdomain: updatedTenant.subdomain,
        isActive: updatedTenant.isActive,
        subscription: updatedTenant.subscription,
        trialEndsAt: updatedTenant.trialEndsAt,
        settings: updatedTenant.settings,
        createdAt: updatedTenant.createdAt,
        updatedAt: updatedTenant.updatedAt,
      }
    });
  } catch (error) {
    logger.error('Error updating tenant settings:', error as Error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update tenant settings' },
      { status: 500 }
    );
  }
}
