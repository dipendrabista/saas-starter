/**
 * Team Management API Routes
 *
 * Handles team member operations for organizations
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { emailService } from '@/lib/email/service';

const prisma = new PrismaClient();

// GET /api/organizations/[id]/team - Get organization members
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

    // Get the current logged-in user (for demo purposes, get admin user)
    // In a real app, this would come from JWT token or session
    const user = await prisma.user.findFirst({
      where: {
        isActive: true,
        email: 'admin@example.com', // Get the admin user specifically
      },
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

    // Get team members from organization settings
    let formattedMembers = [];

    try {
      if (organization.settings) {
        const settings = JSON.parse(organization.settings);
        const members = settings.members || [];

        if (members.length > 0) {
          // Return members from organization settings
          formattedMembers = members;
        } else {
          // Fallback: return the organization owner as the only member
          formattedMembers = [
            {
              id: user.id,
              name: user.name,
              email: user.email,
              image: user.image,
              role: 'OWNER',
              joinedAt: organization.createdAt.toISOString(),
              lastLoginAt: user.lastLoginAt?.toISOString() || null,
            },
          ];
        }
      } else {
        // Fallback: return the organization owner as the only member
        formattedMembers = [
          {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
            role: 'OWNER',
            joinedAt: organization.createdAt.toISOString(),
            lastLoginAt: user.lastLoginAt?.toISOString() || null,
          },
        ];
      }
    } catch (error) {
      console.error('Error parsing organization settings:', error);
      // Fallback: return the organization owner as the only member
      formattedMembers = [
        {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: 'OWNER',
          joinedAt: organization.createdAt.toISOString(),
          lastLoginAt: user.lastLoginAt?.toISOString() || null,
        },
      ];
    }

    return NextResponse.json({
      success: true,
      data: formattedMembers,
    });
  } catch (error: any) {
    console.error('Error fetching organization members:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch organization members' },
      { status: 500 }
    );
  }
}

// POST /api/organizations/[id]/team - Invite team member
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

    const body = await request.json();
    const { email, role = 'MEMBER' } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    // Get the current logged-in user (for demo purposes, get admin user)
    // In a real app, this would come from JWT token or session
    const user = await prisma.user.findFirst({
      where: {
        isActive: true,
        email: 'admin@example.com', // Get the admin user specifically
      },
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

    // For now, allow any authenticated user to invite members
    // TODO: Implement proper ownership checking when userOrganizations model is available

    // Generate a unique invite token
    const token = generateInviteToken();
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours

    // Create invite data
    const inviteData = {
      id: 'invite-' + Date.now(),
      token,
      email,
      role,
      expiresAt: expiresAt.toISOString(),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    // Store invite in organization settings (JSON field)
    let currentSettings: any = {};
    try {
      if (organization.settings) {
        currentSettings = JSON.parse(organization.settings);
      }
    } catch (error) {
      console.error('Error parsing organization settings:', error);
    }

    // Add the new invite to pending invites
    const pendingInvites = currentSettings.pendingInvites || [];
    pendingInvites.push(inviteData);

    // Update organization settings with new invite
    const updatedSettings = {
      ...currentSettings,
      pendingInvites,
    };

    // Save to database
    await prisma.organization.update({
      where: { id: params.id },
      data: {
        settings: JSON.stringify(updatedSettings),
      },
    });

    // Generate invite URL
    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/invite/${token}`;

    // Send email notification
    try {
      await emailService.sendTeamInviteEmail({
        email: email,
        organizationName: organization.name,
        inviterName: user.name || 'Organization Owner',
        inviteUrl: inviteUrl,
        expiresIn: '48 hours',
      });
      console.log('Team invitation email sent successfully to:', email);
    } catch (emailError: any) {
      console.error('Failed to send team invitation email:', emailError);
      console.log('Email service error details:', {
        error: emailError.message,
        stack: emailError.stack,
      });
      // Don't fail the entire request if email fails
    }

    console.log('Team Invitation Created:', {
      id: inviteData.id,
      email,
      role,
      organizationId: params.id,
      inviteUrl,
      expiresAt: inviteData.expiresAt,
    });

    return NextResponse.json({
      success: true,
      message: 'Team member invited successfully!',
      data: {
        id: inviteData.id,
        email,
        role,
        inviteUrl,
        expiresAt: inviteData.expiresAt,
        status: 'PENDING',
      },
    });
  } catch (error: any) {
    console.error('Error inviting team member:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to invite team member' },
      { status: 500 }
    );
  }
}

// Helper function to generate invite token
function generateInviteToken(): string {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// PUT /api/organizations/[id]/team - Update member role
export async function PUT(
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

    const body = await request.json();

    // For demo purposes, return success
    return NextResponse.json({
      success: true,
      message: 'Member role updated successfully (demo mode)',
    });
  } catch (error: any) {
    console.error('Error updating member role:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update member role' },
      { status: 500 }
    );
  }
}

// DELETE /api/organizations/[id]/team - Remove team member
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

    // For demo purposes, return success
    return NextResponse.json({
      success: true,
      message: 'Team member removed successfully (demo mode)',
    });
  } catch (error: any) {
    console.error('Error removing team member:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to remove team member' },
      { status: 500 }
    );
  }
}
