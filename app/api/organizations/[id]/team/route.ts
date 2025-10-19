/**
 * Team Management API Routes
 *
 * Handles team member operations for organizations
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { withAuth } from '@/lib/auth/middleware';
import { emailService } from '@/lib/email/service';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// GET /api/organizations/[id]/team - Get organization members
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(
    async (req, authContext) => {
      try {
        const user = authContext.user;

        // User is already authenticated via middleware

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
              // Fetch current user data for each member to get updated lastLoginAt
              const memberIds = members.map((member: any) => member.id);
              const currentUsers = await prisma.user.findMany({
                where: {
                  id: {
                    in: memberIds,
                  },
                },
                select: {
                  id: true,
                  name: true,
                  email: true,
                  image: true,
                  lastLoginAt: true,
                },
              });

              // Merge current user data with stored member data
              formattedMembers = members.map((member: any) => {
                const currentUser = currentUsers.find(
                  (u) => u.id === member.id
                );
                return {
                  ...member,
                  name: currentUser?.name || member.name,
                  email: currentUser?.email || member.email,
                  image: currentUser?.image || member.image,
                  lastLoginAt:
                    currentUser?.lastLoginAt?.toISOString() ||
                    member.lastLoginAt,
                };
              });
            } else {
              // Fallback: return the organization owner as the only member
              formattedMembers = [
                {
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  image: user.image,
                  role: 'tenant_admin',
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
                role: 'tenant_admin',
                joinedAt: organization.createdAt.toISOString(),
                lastLoginAt: user.lastLoginAt?.toISOString() || null,
              },
            ];
          }
        } catch (error) {
          logger.error('Error parsing organization settings:', error as Error);
          // Fallback: return the organization owner as the only member
          formattedMembers = [
            {
              id: user.id,
              name: user.name,
              email: user.email,
              image: user.image,
              role: 'tenant_admin',
              joinedAt: organization.createdAt.toISOString(),
              lastLoginAt: user.lastLoginAt?.toISOString() || null,
            },
          ];
        }

        return NextResponse.json({
          success: true,
          data: formattedMembers,
        });
      } catch (error: unknown) {
        logger.error('Error fetching organization members:', error as Error);
        return NextResponse.json(
          { success: false, error: 'Failed to fetch organization members' },
          { status: 500 }
        );
      }
    },
    { requiredRole: 'USER' }
  )(request);
}

// POST /api/organizations/[id]/team - Invite team member
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(
    async (req, authContext) => {
      try {
        const user = authContext.user;

        const body = await request.json();
        const { email, role = 'member' } = body;

        if (!email) {
          return NextResponse.json(
            { success: false, error: 'Email is required' },
            { status: 400 }
          );
        }

        // User is already authenticated via middleware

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
        // Check if user has permission to manage this organization
        const hasPermission = await checkOrganizationPermission(
          currentUser.id,
          organizationId,
          'manage'
        );
        if (!hasPermission) {
          return NextResponse.json(
            { success: false, error: 'Insufficient permissions' },
            { status: 403 }
          );
        }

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
        let currentSettings: unknown = {};
        try {
          if (organization.settings) {
            currentSettings = JSON.parse(organization.settings);
          }
        } catch (error) {
          logger.error('Error parsing organization settings:', error as Error);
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

        // Generate invite URL with tenant subdomain (not organization subdomain)
        const baseUrl =
          process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

        // Get tenant information to use tenant subdomain for invite URL
        const tenant = organization.tenantId
          ? await prisma.tenant.findUnique({
              where: { id: organization.tenantId },
              select: { subdomain: true },
            })
          : null;

        const inviteUrl = tenant?.subdomain
          ? `${baseUrl.replace('localhost:3000', `${tenant.subdomain}.localhost:3000`)}/invite/${token}`
          : `${baseUrl}/invite/${token}`;

        // Send email notification
        try {
          await emailService.sendTeamInviteEmail({
            email: email,
            organizationName: organization.name,
            inviterName: user.name || 'Organization Owner',
            inviteUrl: inviteUrl,
            expiresIn: '48 hours',
          });
        } catch (emailError: any) {
          logger.error('Failed to send team invitation email:', emailError);
          // Don't fail the entire request if email fails
        }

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
      } catch (error: unknown) {
        logger.error('Error inviting team member:', error as Error);
        return NextResponse.json(
          { success: false, error: 'Failed to invite team member' },
          { status: 500 }
        );
      }
    },
    { requiredRole: 'USER' }
  )(request);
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
    const { memberId, role } = body;

    if (!memberId || !role) {
      return NextResponse.json(
        { success: false, error: 'Member ID and role are required' },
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

    // Get current members
    const members = currentSettings.members || [];

    // Check if the member exists
    const memberToUpdate = members.find(
      (member: any) => member.id === memberId
    );
    if (!memberToUpdate) {
      return NextResponse.json(
        { success: false, error: 'Member not found' },
        { status: 404 }
      );
    }

    // Check if user is trying to change the owner's role (prevent owner role change)
    if (memberToUpdate.role === 'tenant_admin') {
      return NextResponse.json(
        { success: false, error: 'Cannot change the organization owner role' },
        { status: 400 }
      );
    }

    // Update the member's role
    const updatedMembers = members.map((member: any) => {
      if (member.id === memberId) {
        return {
          ...member,
          role: role,
        };
      }
      return member;
    });

    // Update organization settings
    const updatedSettings = {
      ...currentSettings,
      members: updatedMembers,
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
      message: 'Member role updated successfully',
    });
  } catch (error: unknown) {
    logger.error('Error updating member role:', error as Error);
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
  return withAuth(
    async (req, authContext) => {
      try {
        const user = authContext.user;

        // Get member ID from query parameters
        const url = new URL(request.url);
        const memberId = url.searchParams.get('memberId');

        if (!memberId) {
          return NextResponse.json(
            { success: false, error: 'Member ID is required' },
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

        // Get current members
        const members = currentSettings.members || [];

        // Check if the member exists
        const memberToRemove = members.find(
          (member: any) => member.id === memberId
        );
        if (!memberToRemove) {
          return NextResponse.json(
            { success: false, error: 'Member not found' },
            { status: 404 }
          );
        }

        // Check if user is trying to remove themselves (prevent self-removal)
        if (memberId === user.id) {
          return NextResponse.json(
            {
              success: false,
              error: 'You cannot remove yourself from the organization',
            },
            { status: 400 }
          );
        }

        // Check if user is trying to remove the owner (prevent owner removal)
        if (memberToRemove.role === 'tenant_admin') {
          return NextResponse.json(
            { success: false, error: 'Cannot remove the organization owner' },
            { status: 400 }
          );
        }

        // Remove the member from the members array
        const updatedMembers = members.filter(
          (member: any) => member.id !== memberId
        );

        // Update organization settings
        const updatedSettings = {
          ...currentSettings,
          members: updatedMembers,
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
          message: 'Team member removed successfully',
        });
      } catch (error: unknown) {
        logger.error('Error removing team member:', error as Error);
        return NextResponse.json(
          { success: false, error: 'Failed to remove team member' },
          { status: 500 }
        );
      }
    },
    { requiredRole: 'USER' }
  )(request);
}
