/**
 * Tenants API Route
 *
 * Handles tenant management operations.
 * Requires tenant context and appropriate permissions.
 */

import { NextRequest, NextResponse } from 'next/server';
import { tenantService } from '@/lib/tenant';
import {
  extractTenantFromRequest,
  createTenantAwareResponse,
  createTenantErrorResponse,
} from '@/lib/tenant/middleware';

// GET /api/tenants - Get current tenant information
export async function GET(request: NextRequest) {
  try {
    const tenantContext = await extractTenantFromRequest(request);

    if (!tenantContext.tenant) {
      return createTenantErrorResponse('Tenant not found', tenantContext, 404);
    }

    // Get tenant details with stats from database
    const [tenant, stats] = await Promise.all([
      tenantService.getTenantById(tenantContext.tenant.id),
      tenantService.getTenantStats(tenantContext.tenant.id),
    ]);

    if (!tenant) {
      return createTenantErrorResponse('Tenant not found', tenantContext, 404);
    }

    return createTenantAwareResponse(
      {
        tenant: {
          id: tenant.id,
          name: tenant.name,
          slug: tenant.slug,
          domain: tenant.domain,
          subdomain: tenant.subdomain,
          logo: tenant.logo,
          subscription: tenant.subscription,
          isActive: tenant.isActive,
          trialEndsAt: tenant.trialEndsAt,
          createdAt: tenant.createdAt,
          updatedAt: tenant.updatedAt,
        },
        stats,
      },
      tenantContext
    );
  } catch (error) {
    console.error('Error fetching tenant:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tenant information' },
      { status: 500 }
    );
  }
}

// PUT /api/tenants - Update tenant information
export async function PUT(request: NextRequest) {
  try {
    const tenantContext = await extractTenantFromRequest(request);

    if (!tenantContext.tenant) {
      return createTenantErrorResponse('Tenant not found', tenantContext, 404);
    }

    const body = await request.json();
    const { name, logo, settings } = body;

    // Only allow certain fields to be updated
    const updateData: any = {};
    if (name) updateData.name = name;
    if (logo !== undefined) updateData.logo = logo;
    if (settings) updateData.settings = settings;

    const updatedTenant = await tenantService.updateTenant(
      tenantContext.tenant.id,
      updateData
    );

    return createTenantAwareResponse(
      {
        tenant: updatedTenant,
        message: 'Tenant updated successfully',
      },
      tenantContext
    );
  } catch (error) {
    console.error('Error updating tenant:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to update tenant',
      },
      { status: 500 }
    );
  }
}
