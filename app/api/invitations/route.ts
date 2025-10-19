/**
 * Invitations API Route
 * 
 * Handles invitation creation, listing, and management.
 * Requires tenant context and admin permissions.
 */

import { NextRequest, NextResponse } from 'next/server';
import { invitationService } from '@/lib/invitation';
import { tenantService } from '@/lib/tenant';
import { extractTenantFromRequest, createTenantAwareResponse, createTenantErrorResponse } from '@/lib/tenant/middleware';
import { logger } from '@/lib/logger';

// GET /api/invitations - List invitations for tenant
export async function GET(request: NextRequest) {
  try {
    const tenantContext = await extractTenantFromRequest(request);
    
    if (!tenantContext.tenant) {
      return createTenantErrorResponse('Tenant not found', tenantContext, 404);
    }

    const invitations = await invitationService.getTenantInvitations(tenantContext.tenant.id);
    
    return createTenantAwareResponse(
      { invitations },
      tenantContext
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch invitations' },
      { status: 500 }
    );
  }
}

// POST /api/invitations - Create new invitation
export async function POST(request: NextRequest) {
  try {
    const tenantContext = await extractTenantFromRequest(request);
    
    if (!tenantContext.tenant) {
      return createTenantErrorResponse('Tenant not found', tenantContext, 404);
    }

    const body = await request.json();
    const { email, role, invitedBy } = body;

    // Validate required fields
    if (!email || !role || !invitedBy) {
      return createTenantErrorResponse('Missing required fields', tenantContext, 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return createTenantErrorResponse('Invalid email format', tenantContext, 400);
    }

    // Validate role
    const validRoles = ['member', 'tenant_admin', 'organization_manager'];
    if (!validRoles.includes(role)) {
      return createTenantErrorResponse('Invalid role', tenantContext, 400);
    }

    // Check user limits
    const userLimitCheck = await tenantService.checkUserLimit(tenantContext.tenant.id);
    if (!userLimitCheck.canAddUser) {
      return createTenantErrorResponse(
        `User limit reached. Current: ${userLimitCheck.currentCount}, Limit: ${userLimitCheck.limit}`,
        tenantContext,
        403
      );
    }

    // Create invitation
    const result = await invitationService.createInvitation({
      email,
      role,
      invitedBy,
      tenantId: tenantContext.tenant.id,
      expiresInDays: 7,
    });

    if (!result.success) {
      return createTenantErrorResponse(result.error || 'Failed to create invitation', tenantContext, 400);
    }

    // Send invitation email
    const baseUrl = request.nextUrl.origin;
    const emailSent = await invitationService.sendInvitationEmail(
      result.invitation!,
      currentUser.name || currentUser.email || 'System',
      tenantContext.tenant.name,
      baseUrl
    );

    if (!emailSent) {
      logger.warn('Failed to send invitation email for:', email);
    }

    return createTenantAwareResponse(
      { 
        invitation: result.invitation,
        emailSent,
        message: 'Invitation created successfully' 
      },
      tenantContext,
      201
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create invitation' },
      { status: 500 }
    );
  }
}
