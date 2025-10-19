/**
 * Resend Invitation API Route
 * 
 * API route for resending user invitations.
 * Validates the invitation and sends a new email.
 */

import { NextRequest, NextResponse } from 'next/server';
import { invitationService } from '@/lib/invitation';
import { emailService } from '@/lib/email';
import { z } from 'zod';
import { logger } from '@/lib/logger';

// Validation schema for resend invitation request
const resendInvitationSchema = z.object({
  id: z.string().uuid(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = resendInvitationSchema.parse({ id: params.id });

    // Get the invitation
    const invitation = await invitationService.getInvitationById(id);
    if (!invitation) {
      return NextResponse.json(
        { error: 'Invitation not found' },
        { status: 404 }
      );
    }

    // Check if invitation is still valid
    if (invitation.isAccepted) {
      return NextResponse.json(
        { error: 'Invitation has already been accepted' },
        { status: 400 }
      );
    }

    if (new Date(invitation.expiresAt) <= new Date()) {
      return NextResponse.json(
        { error: 'Invitation has expired' },
        { status: 400 }
      );
    }

    // Get tenant information for the invitation URL
    const tenant = invitation.tenant;
    const invitationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/accept-invitation?token=${invitation.token}`;

    // Send invitation email
    await emailService.sendUserInvitationEmail(
      invitation.email,
      {
        name: invitation.email, // We don't have the user's name yet
        inviterName: invitation.invitedBy.name || 'Admin',
        invitationUrl,
        role: invitation.role,
      }
    );

    return NextResponse.json(
      { success: true, message: 'Invitation resent successfully' },
      { status: 200 }
    );
  } catch (error) {
    logger.error('Error resending invitation:', error as Error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to resend invitation' },
      { status: 500 }
    );
  }
}
