/**
 * Individual Invitation API Route
 * 
 * Handles individual invitation operations (cancel, resend).
 */

import { NextRequest, NextResponse } from 'next/server';
import { invitationService } from '@/lib/invitation';
import { extractTenantFromRequest, createTenantAwareResponse, createTenantErrorResponse } from '@/lib/tenant/middleware';

// DELETE /api/invitations/[id] - Cancel invitation
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenantContext = await extractTenantFromRequest(request);
    
    if (!tenantContext.tenant) {
      return createTenantErrorResponse('Tenant not found', tenantContext, 404);
    }

    const success = await invitationService.cancelInvitation(
      params.id,
      tenantContext.tenant.id
    );

    if (!success) {
      return createTenantErrorResponse('Invitation not found or already accepted', tenantContext, 404);
    }

    return createTenantAwareResponse(
      { message: 'Invitation cancelled successfully' },
      tenantContext
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to cancel invitation' },
      { status: 500 }
    );
  }
}

// POST /api/invitations/[id]/resend - Resend invitation email
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenantContext = await extractTenantFromRequest(request);
    
    if (!tenantContext.tenant) {
      return createTenantErrorResponse('Tenant not found', tenantContext, 404);
    }

    const baseUrl = request.nextUrl.origin;
    const emailSent = await invitationService.resendInvitation(
      params.id,
      tenantContext.tenant.id,
      currentUser.name || currentUser.email || 'System',
      tenantContext.tenant.name,
      baseUrl
    );

    if (!emailSent) {
      return createTenantErrorResponse('Failed to resend invitation', tenantContext, 400);
    }

    return createTenantAwareResponse(
      { message: 'Invitation email sent successfully' },
      tenantContext
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to resend invitation' },
      { status: 500 }
    );
  }
}
