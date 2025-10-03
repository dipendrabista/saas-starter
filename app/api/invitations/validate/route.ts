/**
 * Validate Invitation API Route
 * 
 * Validates invitation tokens and returns invitation details.
 */

import { NextRequest, NextResponse } from 'next/server';
import { invitationService } from '@/lib/invitation';

// GET /api/invitations/validate?token=... - Validate invitation token
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: 'Token is required' },
        { status: 400 }
      );
    }

    const validation = await invitationService.validateInvitation(token);

    if (!validation.isValid) {
      return NextResponse.json(
        { 
          error: validation.error,
          isExpired: validation.isExpired,
          isAlreadyAccepted: validation.isAlreadyAccepted,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      invitation: {
        email: validation.invitation?.email,
        role: validation.invitation?.role,
        expiresAt: validation.invitation?.expiresAt,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to validate invitation' },
      { status: 500 }
    );
  }
}
