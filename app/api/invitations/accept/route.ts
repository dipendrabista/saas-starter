/**
 * Accept Invitation API Route
 * 
 * Handles invitation acceptance and user account creation.
 */

import { NextRequest, NextResponse } from 'next/server';
import { invitationService } from '@/lib/invitation';

// POST /api/invitations/accept - Accept invitation
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, password, name } = body;

    // Validate required fields
    if (!token || !password || !name) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate password strength
    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long' },
        { status: 400 }
      );
    }

    // Accept invitation
    const result = await invitationService.acceptInvitation({
      token,
      password,
      name,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { 
        message: 'Account created successfully',
        user: {
          email: result.invitation?.email,
          name,
          role: result.invitation?.role,
        }
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to accept invitation' },
      { status: 500 }
    );
  }
}
