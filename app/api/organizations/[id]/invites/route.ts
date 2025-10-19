/**
 * Invite Management API Routes
 *
 * Handles team invitation operations
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { withAuth } from '@/lib/auth/middleware';
import { emailService } from '@/lib/email/service';
import { logger } from '@/lib/logger';
import React from 'react';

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
    let pendingInvites: unknown[] = [];
    try {
      if (organization.settings) {
        const settings = JSON.parse(organization.settings);
        pendingInvites = settings.pendingInvites || [];

        // Filter out expired invites
        const now = new Date();
        pendingInvites = pendingInvites.filter((invite: React.FormEvent) => {
          const expiresAt = new Date(invite.expiresAt);
          return expiresAt > now && invite.status === 'PENDING';
        });
      }
    } catch (error) {
      logger.error('Error parsing organization settings:', error as Error);
    }

    // Format the response
    const formattedInvites = pendingInvites.map((invite: React.FormEvent) => ({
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
  } catch (error: unknown) {
    logger.error('Error fetching pending invitations:', error as Error);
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
    let currentSettings: unknown = {};
    try {
      if (organization.settings) {
        currentSettings = JSON.parse(organization.settings);
      }
    } catch (error) {
      logger.error('Error parsing organization settings:', error as Error);
    }

    // Update pending invites to mark the specific invite as cancelled
    const pendingInvites = currentSettings.pendingInvites || [];
    const updatedInvites = pendingInvites.map((invite: React.FormEvent) => {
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
  } catch (error: unknown) {
    logger.error('Error cancelling invitation:', error as Error);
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
  return withAuth(
    async (req, authContext) => {
      try {
        const user = authContext.user;
        const body = await request.json();
        const { inviteId } = body;

        if (!inviteId) {
          return NextResponse.json(
            { success: false, error: 'Invite ID is required' },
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
        let currentSettings: unknown = {};
        try {
          if (organization.settings) {
            currentSettings = JSON.parse(organization.settings);
          }
        } catch (error) {
          logger.error('Error parsing organization settings:', error as Error);
        }

        // Find the invite to resend
        const pendingInvites = currentSettings.pendingInvites || [];
        const inviteToResend = pendingInvites.find(
          (invite: React.FormEvent) => invite.id === inviteId
        );

        if (!inviteToResend) {
          return NextResponse.json(
            { success: false, error: 'Invitation not found' },
            { status: 404 }
          );
        }

        // Check if invite is still valid (not expired)
        const expiresAt = new Date(inviteToResend.expiresAt);
        const now = new Date();
        if (expiresAt <= now) {
          return NextResponse.json(
            { success: false, error: 'Invitation has expired' },
            { status: 400 }
          );
        }

        // Get tenant information for correct subdomain
        const tenant = await prisma.tenant.findUnique({
          where: { id: organization.tenantId },
          select: { subdomain: true },
        });

        // Generate invite URL with tenant subdomain
        const baseUrl =
          process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const inviteUrl = tenant?.subdomain
          ? `${baseUrl.replace('localhost:3000', `${tenant.subdomain}.localhost:3000`)}/invite/${inviteToResend.token}`
          : `${baseUrl}/invite/${inviteToResend.token}`;

        // Send email notification
        try {
          await emailService.sendTeamInviteEmail({
            email: inviteToResend.email,
            organizationName: organization.name,
            inviterName: user.name || 'Organization Owner',
            inviteUrl: inviteUrl,
            expiresIn: '48 hours',
          });
        } catch (emailError) {
          logger.error('Error sending resend invitation email:', emailError);
          return NextResponse.json(
            { success: false, error: 'Failed to send invitation email' },
            { status: 500 }
          );
        }

        return NextResponse.json({
          success: true,
          message: 'Invitation resent successfully',
        });
      } catch (error: unknown) {
        logger.error('Error resending invitation:', error as Error);
        return NextResponse.json(
          { success: false, error: 'Failed to resend invitation' },
          { status: 500 }
        );
      }
    },
    { requiredRole: 'USER' }
  )(request);
}
