/**
 * Invite Acceptance API Routes
 *
 * Handles team invitation acceptance
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/invite/[token] - Get invite details
export async function GET(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    // Find invite token in organization settings
    const organizations = await prisma.organization.findMany({
      where: { isActive: true },
    });

    let inviteData = null;
    let organizationData = null;

    // Search through all organizations to find the invite token
    for (const org of organizations) {
      try {
        if (org.settings) {
          const settings = JSON.parse(org.settings);
          const pendingInvites = settings.pendingInvites || [];

          const invite = pendingInvites.find(
            (inv: any) => inv.token === params.token && inv.status === 'PENDING'
          );

          if (invite) {
            inviteData = invite;
            organizationData = {
              id: org.id,
              name: org.name,
              description: org.description,
              logo: null,
            };
            break;
          }
        }
      } catch (error) {
        console.error('Error parsing organization settings:', error);
      }
    }

    if (!inviteData || !organizationData) {
      return NextResponse.json(
        { success: false, error: 'Invalid invitation link' },
        { status: 404 }
      );
    }

    // Check if invite is expired
    const expiresAt = new Date(inviteData.expiresAt);
    if (expiresAt < new Date()) {
      return NextResponse.json(
        { success: false, error: 'Invitation has expired' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        email: inviteData.email,
        role: inviteData.role,
        organization: organizationData,
        expiresAt: inviteData.expiresAt,
      },
    });
  } catch (error) {
    console.error('Error fetching invite details:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch invite details' },
      { status: 500 }
    );
  }
}

// POST /api/invite/[token] - Accept invitation
export async function POST(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    // Find the user by email (they might be signing up for the first time)
    let user = await prisma.user.findUnique({
      where: { email },
    });

    // If user doesn't exist, create a new user
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: email.split('@')[0], // Use email prefix as name
          isActive: true,
          emailVerified: null, // Will be verified when they accept the invite
        },
      });
    }

    // Find and validate the invite token
    const organizations = await prisma.organization.findMany({
      where: { isActive: true },
    });

    let inviteData = null;
    let organizationId = null;

    // Search through all organizations to find the invite token
    for (const org of organizations) {
      try {
        if (org.settings) {
          const settings = JSON.parse(org.settings);
          const pendingInvites = settings.pendingInvites || [];

          const invite = pendingInvites.find(
            (inv: any) => inv.token === params.token && inv.status === 'PENDING'
          );

          if (invite) {
            inviteData = invite;
            organizationId = org.id;
            break;
          }
        }
      } catch (error) {
        console.error('Error parsing organization settings:', error);
      }
    }

    if (!inviteData || !organizationId) {
      return NextResponse.json(
        { success: false, error: 'Invalid invitation link' },
        { status: 404 }
      );
    }

    // Check if invite is expired
    const expiresAt = new Date(inviteData.expiresAt);
    if (expiresAt < new Date()) {
      return NextResponse.json(
        { success: false, error: 'Invitation has expired' },
        { status: 400 }
      );
    }

    // Check if user email matches the invitation email
    if (user.email !== inviteData.email) {
      return NextResponse.json(
        { success: false, error: 'Email does not match invitation' },
        { status: 400 }
      );
    }

    // Mark the invitation as accepted in organization settings
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (organization) {
      let currentSettings: any = {};
      try {
        if (organization.settings) {
          currentSettings = JSON.parse(organization.settings);
        }
      } catch (error) {
        console.error('Error parsing organization settings:', error);
      }

      // Update pending invites to mark the specific invite as accepted
      const pendingInvites = currentSettings.pendingInvites || [];
      const updatedInvites = pendingInvites.map((invite: any) => {
        if (invite.id === inviteData.id) {
          return {
            ...invite,
            status: 'ACCEPTED',
            acceptedAt: new Date().toISOString(),
          };
        }
        return invite;
      });

      // Add the user to the organization members list
      const currentMembers = currentSettings.members || [];
      const newMember = {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: inviteData.role,
        joinedAt: new Date().toISOString(),
        lastLoginAt: user.lastLoginAt?.toISOString() || null,
      };

      // Check if user is already a member
      const existingMemberIndex = currentMembers.findIndex(
        (member: any) => member.id === user.id
      );
      if (existingMemberIndex >= 0) {
        // Update existing member
        currentMembers[existingMemberIndex] = newMember;
      } else {
        // Add new member
        currentMembers.push(newMember);
      }

      // Update organization settings
      const updatedSettings = {
        ...currentSettings,
        pendingInvites: updatedInvites,
        members: currentMembers,
      };

      // Save to database
      await prisma.organization.update({
        where: { id: organizationId },
        data: {
          settings: JSON.stringify(updatedSettings),
        },
      });

      console.log('Organization settings updated:', {
        organizationId,
        membersCount: currentMembers.length,
        members: currentMembers.map((m) => ({
          id: m.id,
          email: m.email,
          role: m.role,
        })),
      });
    }

    console.log('Invitation Accepted:', {
      token: params.token,
      userId: user.id,
      organizationId: organizationId,
      role: inviteData.role,
      userMessage: body.message || 'No message provided',
    });

    return NextResponse.json({
      success: true,
      message: 'Successfully joined the organization!',
      organizationId: organizationId,
    });
  } catch (error: any) {
    console.error('Error accepting invitation:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to accept invitation' },
      { status: 500 }
    );
  }
}
