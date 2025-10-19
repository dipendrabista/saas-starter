/**
 * Team Management Service
 *
 * Handles team invitations, member management, and role assignments
 */

import { PrismaClient } from '@prisma/client';
import {
  InviteTeamMemberDto,
  AcceptInviteDto,
  UpdateMemberRoleDto,
} from './dto/team.dto';
import { emailService } from '../email/service';
import { logger } from '@/lib/logger';
import React from 'react';

export class TeamService {
  constructor(
    private prisma: PrismaClient,
    private emailService: React.FormEvent
  ) {}

  /**
   * Invite a team member to organization
   */
  async inviteTeamMember(
    organizationId: string,
    inviterId: string,
    inviteDto: InviteTeamMemberDto
  ): Promise<{ success: boolean; message: string }> {
    const { email, role = 'member' } = inviteDto;

    // Check if inviter is organization owner
    const inviterOrg = await this.prisma.userOrganizationss.findUnique({
      where: {
        userId_organizationId: {
          userId: inviterId,
          organizationId,
        },
      },
    });

    if (!inviterOrg || inviterOrg.role !== 'tenant_admin') {
      throw new Error('Only organization owners can invite team members');
    }

    // Get organization details
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      include: {
        tenant: true,
      },
    });

    if (!organization) {
      throw new Error('Organization not found');
    }

    // Check if user is already a member
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      const existingMember = await this.prisma.userOrganizations.findUnique({
        where: {
          userId_organizationId: {
            userId: existingUser.id,
            organizationId,
          },
        },
      });

      if (existingMember) {
        throw new Error('User is already a member of this organization');
      }
    }

    // Check for existing pending invite
    const existingInvite = await this.prisma.inviteTokens.findFirst({
      where: {
        email,
        organizationId,
        status: 'PENDING',
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (existingInvite) {
      throw new Error('An invitation has already been sent to this email');
    }

    // Generate invite token
    const token = this.generateInviteToken();
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours

    // Create invite token
    const inviteTokens = await this.prisma.inviteTokens.create({
      data: {
        token,
        email,
        organizationId,
        role,
        expiresAt,
      },
    });

    // Send invitation email
    try {
      await this.emailService.sendTeamInviteEmail({
        email,
        organizationName: organization.name,
        inviterName: 'Organization Owner', // You might want to get this from user data
        inviteUrl: `${process.env.NEXT_PUBLIC_APP_URL}/invite/${token}`,
        expiresIn: '48 hours',
      });
    } catch (error) {
      logger.error('Failed to send invitation email:', error as Error);
      // Don't throw error here, just log it
    }

    return {
      success: true,
      message: 'Invitation sent successfully',
    };
  }

  /**
   * Accept team invitation
   */
  async acceptInvite(
    token: string,
    userId: string,
    acceptDto: AcceptInviteDto
  ): Promise<{ success: boolean; message: string; organizationId: string }> {
    // Find and validate invite token
    const inviteTokens = await this.prisma.inviteTokens.findUnique({
      where: { token },
      include: {
        organization: true,
      },
    });

    if (!inviteTokens) {
      throw new Error('Invalid invitation token');
    }

    if (inviteTokens.status !== 'PENDING') {
      throw new Error('Invitation has already been used or cancelled');
    }

    if (inviteTokens.expiresAt < new Date()) {
      throw new Error('Invitation has expired');
    }

    // Get user details
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Check if user email matches invite email
    if (user.email !== inviteTokens.email) {
      throw new Error('Email does not match invitation');
    }

    // Check if user is already a member
    const existingMember = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId: inviteTokens.organizationId,
        },
      },
    });

    if (existingMember) {
      throw new Error('User is already a member of this organization');
    }

    // Add user to organization
    await this.prisma.userOrganizations.create({
      data: {
        userId,
        organizationId: inviteTokens.organizationId,
        role: inviteTokens.role,
      },
    });

    // Mark invite as accepted
    await this.prisma.inviteTokens.update({
      where: { id: inviteTokens.id },
      data: {
        status: 'ACCEPTED',
        acceptedAt: new Date(),
      },
    });

    return {
      success: true,
      message: 'Successfully joined the organization',
      organizationId: inviteTokens.organizationId,
    };
  }

  /**
   * Get organization members
   */
  async getOrganizationMembers(organizationId: string, userId: string) {
    // Check if user has access to organization
    const userOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    if (!userOrg) {
      throw new Error('You do not have access to this organization');
    }

    const members = await this.prisma.userOrganizations.findMany({
      where: {
        organizationId,
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            lastLoginAt: true,
          },
        },
      },
      orderBy: {
        joinedAt: 'asc',
      },
    });

    return members.map((member) => ({
      id: member.user.id,
      name: member.user.name,
      email: member.user.email,
      image: member.user.image,
      role: member.role,
      joinedAt: member.joinedAt,
      lastLoginAt: member.user.lastLoginAt,
    }));
  }

  /**
   * Get pending invitations
   */
  async getPendingInvitations(organizationId: string, userId: string) {
    // Check if user is organization owner
    const userOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    if (!userOrg || userOrg.role !== 'tenant_admin') {
      throw new Error('Only organization owners can view pending invitations');
    }

    const pendingInvites = await this.prisma.inviteTokens.findMany({
      where: {
        organizationId,
        status: 'PENDING',
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return pendingInvites.map((invite) => ({
      id: invite.id,
      email: invite.email,
      role: invite.role,
      expiresAt: invite.expiresAt,
      createdAt: invite.createdAt,
    }));
  }

  /**
   * Update member role
   */
  async updateMemberRole(
    organizationId: string,
    memberId: string,
    updaterId: string,
    updateDto: UpdateMemberRoleDto
  ): Promise<{ success: boolean; message: string }> {
    // Check if updater is organization owner
    const updaterOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId: updaterId,
          organizationId,
        },
      },
    });

    if (!updaterOrg || updaterOrg.role !== 'tenant_admin') {
      throw new Error('Only organization owners can update member roles');
    }

    // Check if member exists in organization
    const memberOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId: memberId,
          organizationId,
        },
      },
    });

    if (!memberOrg) {
      throw new Error('Member not found in organization');
    }

    // Update member role
    await this.prisma.userOrganizations.update({
      where: {
        userId_organizationId: {
          userId: memberId,
          organizationId,
        },
      },
      data: {
        role: updateDto.role,
      },
    });

    return {
      success: true,
      message: 'Member role updated successfully',
    };
  }

  /**
   * Remove member from organization
   */
  async removeMember(
    organizationId: string,
    memberId: string,
    removerId: string
  ): Promise<{ success: boolean; message: string }> {
    // Check if remover is organization owner
    const removerOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId: removerId,
          organizationId,
        },
      },
    });

    if (!removerOrg || removerOrg.role !== 'tenant_admin') {
      throw new Error('Only organization owners can remove members');
    }

    // Check if member exists in organization
    const memberOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId: memberId,
          organizationId,
        },
      },
    });

    if (!memberOrg) {
      throw new Error('Member not found in organization');
    }

    // Don't allow removing the last owner
    if (memberOrg.role === 'tenant_admin') {
      const ownerCount = await this.prisma.userOrganizations.count({
        where: {
          organizationId,
          role: 'tenant_admin',
          isActive: true,
        },
      });

      if (ownerCount <= 1) {
        throw new Error('Cannot remove the last owner of the organization');
      }
    }

    // Remove member
    await this.prisma.userOrganizations.update({
      where: {
        userId_organizationId: {
          userId: memberId,
          organizationId,
        },
      },
      data: {
        isActive: false,
      },
    });

    return {
      success: true,
      message: 'Member removed successfully',
    };
  }

  /**
   * Cancel pending invitation
   */
  async cancelInvitation(
    organizationId: string,
    inviteId: string,
    userId: string
  ): Promise<{ success: boolean; message: string }> {
    // Check if user is organization owner
    const userOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    if (!userOrg || userOrg.role !== 'tenant_admin') {
      throw new Error('Only organization owners can cancel invitations');
    }

    // Find and cancel invitation
    const invite = await this.prisma.inviteTokens.findFirst({
      where: {
        id: inviteId,
        organizationId,
        status: 'PENDING',
      },
    });

    if (!invite) {
      throw new Error('Invitation not found');
    }

    await this.prisma.inviteTokens.update({
      where: { id: inviteId },
      data: {
        status: 'CANCELLED',
      },
    });

    return {
      success: true,
      message: 'Invitation cancelled successfully',
    };
  }

  /**
   * Resend invitation
   */
  async resendInvitation(
    organizationId: string,
    inviteId: string,
    userId: string
  ): Promise<{ success: boolean; message: string }> {
    // Check if user is organization owner
    const userOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    if (!userOrg || userOrg.role !== 'tenant_admin') {
      throw new Error('Only organization owners can resend invitations');
    }

    // Find invitation
    const invite = await this.prisma.inviteTokens.findFirst({
      where: {
        id: inviteId,
        organizationId,
        status: 'PENDING',
      },
      include: {
        organization: true,
      },
    });

    if (!invite) {
      throw new Error('Invitation not found');
    }

    // Update expiration time
    const newExpiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours

    await this.prisma.inviteTokens.update({
      where: { id: inviteId },
      data: {
        expiresAt: newExpiresAt,
      },
    });

    // Resend invitation email
    try {
      await this.emailService.sendTeamInviteEmail({
        email: invite.email,
        organizationName: invite.organization.name,
        inviterName: 'Organization Owner', // You might want to get this from user data
        inviteUrl: `${process.env.NEXT_PUBLIC_APP_URL}/invite/${invite.token}`,
        expiresIn: '48 hours',
      });
    } catch (error) {
      logger.error('Failed to resend invitation email:', error as Error);
      // Don't throw error here, just log it
    }

    return {
      success: true,
      message: 'Invitation resent successfully',
    };
  }

  /**
   * Generate secure invite token
   */
  private generateInviteToken(): string {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 32; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
}
