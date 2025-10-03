/**
 * Invite Management API Routes
 *
 * Handles team invitation operations
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/organizations/[id]/invites - Get pending invitations
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Get the current user (for demo purposes, get first active user)
    const user = await prisma.user.findFirst({
      where: { isActive: true },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 400 }
      );
    }

    // Check if organization exists
    const organization = await prisma.organization.findUnique({
      where: { id: params.id },
    });

    if (!organization) {
      return NextResponse.json(
        { success: false, error: 'Organization not found' },
        { status: 404 }
      );
    }

    // Get pending invites from organization settings
    let pendingInvites: any[] = [];
    try {
      if (organization.settings) {
        const settings = JSON.parse(organization.settings);
        pendingInvites = settings.pendingInvites || [];

        // Filter out expired invites
        const now = new Date();
        pendingInvites = pendingInvites.filter((invite: any) => {
          const expiresAt = new Date(invite.expiresAt);
          return expiresAt > now && invite.status === 'PENDING';
        });
      }
    } catch (error) {
      console.error('Error parsing organization settings:', error);
    }

    // Format the response
    const formattedInvites = pendingInvites.map((invite: any) => ({
      id: invite.id,
      email: invite.email,
      role: invite.role,
      expiresAt: invite.expiresAt,
      createdAt: invite.createdAt,
    }));

    return NextResponse.json({
      success: true,
      data: formattedInvites,
    });
  } catch (error: any) {
    console.error('Error fetching pending invitations:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch pending invitations' },
      { status: 500 }
    );
  }
}

// DELETE /api/organizations/[id]/invites - Cancel invitation
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Get invite ID from query parameters
    const url = new URL(request.url);
    const inviteId = url.searchParams.get('inviteId');

    if (!inviteId) {
      return NextResponse.json(
        { success: false, error: 'Invite ID is required' },
        { status: 400 }
      );
    }

    // Get the current user (for demo purposes, get first active user)
    const user = await prisma.user.findFirst({
      where: { isActive: true },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 400 }
      );
    }

    // Check if organization exists
    const organization = await prisma.organization.findUnique({
      where: { id: params.id },
    });

    if (!organization) {
      return NextResponse.json(
        { success: false, error: 'Organization not found' },
        { status: 404 }
      );
    }

    // Get current settings
    let currentSettings: any = {};
    try {
      if (organization.settings) {
        currentSettings = JSON.parse(organization.settings);
      }
    } catch (error) {
      console.error('Error parsing organization settings:', error);
    }

    // Update pending invites to mark the specific invite as cancelled
    const pendingInvites = currentSettings.pendingInvites || [];
    const updatedInvites = pendingInvites.map((invite: any) => {
      if (invite.id === inviteId) {
        return { ...invite, status: 'CANCELLED' };
      }
      return invite;
    });

    // Update organization settings
    const updatedSettings = {
      ...currentSettings,
      pendingInvites: updatedInvites,
    };

    // Save to database
    await prisma.organization.update({
      where: { id: params.id },
      data: {
        settings: JSON.stringify(updatedSettings),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Invitation cancelled successfully',
    });
  } catch (error: any) {
    console.error('Error cancelling invitation:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to cancel invitation' },
      { status: 500 }
    );
  }
}

// POST /api/organizations/[id]/invites - Resend invitation
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // For demo purposes, return success
    return NextResponse.json({
      success: true,
      message: 'Invitation resent successfully (demo mode)',
    });
  } catch (error: any) {
    console.error('Error resending invitation:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to resend invitation' },
      { status: 500 }
    );
  }
}
