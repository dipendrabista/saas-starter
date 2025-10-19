/**
 * User Invitation Service
 * 
 * Service for managing user invitations in the multitenancy system.
 * Handles invitation creation, validation, acceptance, and email sending.
 */

import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'crypto';
import { 
  UserInvitation, 
  CreateInvitationData, 
  InvitationResponse,
  AcceptInvitationData,
  InvitationValidationResult,
  InvitationStats
} from './types';
import { emailService } from '@/lib/email';
import { InvitationEmailData } from './types';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

export class InvitationService {
  /**
   * Create a new user invitation
   */
  async createInvitation(data: CreateInvitationData): Promise<InvitationResponse> {
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (existingUser) {
        return {
          success: false,
          error: 'User with this email already exists',
        };
      }

      // Check if invitation already exists and is pending
      const existingInvitation = await prisma.userInvitation.findFirst({
        where: {
          email: data.email,
          tenantId: data.tenantId,
          isAccepted: false,
          expiresAt: {
            gt: new Date(),
          },
        },
      });

      if (existingInvitation) {
        return {
          success: false,
          error: 'Pending invitation already exists for this email',
        };
      }

      // Generate secure token
      const token = randomBytes(32).toString('hex');
      
      // Calculate expiration date
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + (data.expiresInDays || 7));

      // Create invitation
      const invitation = await prisma.userInvitation.create({
        data: {
          email: data.email,
          role: data.role,
          invitedBy: data.invitedBy,
          tenantId: data.tenantId,
          token,
          expiresAt,
        },
      });

      return {
        success: true,
        invitation,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Send invitation email
   */
  async sendInvitationEmail(
    invitation: UserInvitation,
    inviterName: string,
    tenantName: string,
    baseUrl: string
  ): Promise<boolean> {
    try {
      const invitationUrl = `${baseUrl}/auth/accept-invitation?token=${invitation.token}`;
      const expiresIn = this.formatExpirationTime(invitation.expiresAt);

      const emailData: InvitationEmailData = {
        email: invitation.email,
        inviterName,
        tenantName,
        invitationUrl,
        role: invitation.role,
        expiresIn,
      };

      const result = await emailService.sendUserInvitationEmail(emailData);
      return result.success;
    } catch (error) {
      logger.error('Failed to send invitation email:', error as Error);
      return false;
    }
  }

  /**
   * Validate invitation token
   */
  async validateInvitation(token: string): Promise<InvitationValidationResult> {
    try {
      const invitation = await prisma.userInvitation.findUnique({
        where: { token },
      });

      if (!invitation) {
        return {
          isValid: false,
          error: 'Invalid invitation token',
        };
      }

      if (invitation.isAccepted) {
        return {
          isValid: false,
          isAlreadyAccepted: true,
          error: 'Invitation has already been accepted',
        };
      }

      if (invitation.expiresAt < new Date()) {
        return {
          isValid: false,
          isExpired: true,
          error: 'Invitation has expired',
        };
      }

      return {
        isValid: true,
        invitation,
      };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Accept invitation and create user account
   */
  async acceptInvitation(data: AcceptInvitationData): Promise<InvitationResponse> {
    try {
      // Validate invitation
      const validation = await this.validateInvitation(data.token);
      if (!validation.isValid || !validation.invitation) {
        return {
          success: false,
          error: validation.error,
        };
      }

      const invitation = validation.invitation;

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: invitation.email },
      });

      if (existingUser) {
        return {
          success: false,
          error: 'User with this email already exists',
        };
      }

      // Hash password
      const bcrypt = await import('bcryptjs');
      const hashedPassword = await bcrypt.hash(data.password, 12);

      // Create user account
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: invitation.email,
          password: hashedPassword,
          role: invitation.role,
          tenantId: invitation.tenantId,
          isActive: true,
        },
      });

      // Mark invitation as accepted
      await prisma.userInvitation.update({
        where: { id: invitation.id },
        data: {
          isAccepted: true,
          acceptedAt: new Date(),
        },
      });

      return {
        success: true,
        invitation: {
          ...invitation,
          isAccepted: true,
          acceptedAt: new Date(),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get invitations for a tenant
   */
  async getTenantInvitations(tenantId: string): Promise<UserInvitation[]> {
    const invitations = await prisma.userInvitation.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });

    return invitations;
  }

  /**
   * Get invitation statistics for a tenant
   */
  async getInvitationStats(tenantId: string): Promise<InvitationStats> {
    const [total, pending, accepted, expired, recent] = await Promise.all([
      prisma.userInvitation.count({
        where: { tenantId },
      }),
      prisma.userInvitation.count({
        where: {
          tenantId,
          isAccepted: false,
          expiresAt: { gt: new Date() },
        },
      }),
      prisma.userInvitation.count({
        where: {
          tenantId,
          isAccepted: true,
        },
      }),
      prisma.userInvitation.count({
        where: {
          tenantId,
          isAccepted: false,
          expiresAt: { lte: new Date() },
        },
      }),
      prisma.userInvitation.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    return {
      totalInvitations: total,
      pendingInvitations: pending,
      acceptedInvitations: accepted,
      expiredInvitations: expired,
      recentInvitations: recent,
    };
  }

  /**
   * Cancel/delete an invitation
   */
  async cancelInvitation(invitationId: string, tenantId: string): Promise<boolean> {
    try {
      const invitation = await prisma.userInvitation.findFirst({
        where: {
          id: invitationId,
          tenantId,
          isAccepted: false,
        },
      });

      if (!invitation) {
        return false;
      }

      await prisma.userInvitation.delete({
        where: { id: invitationId },
      });

      return true;
    } catch (error) {
      logger.error('Failed to cancel invitation:', error as Error);
      return false;
    }
  }

  /**
   * Resend invitation email
   */
  async resendInvitation(
    invitationId: string,
    tenantId: string,
    inviterName: string,
    tenantName: string,
    baseUrl: string
  ): Promise<boolean> {
    try {
      const invitation = await prisma.userInvitation.findFirst({
        where: {
          id: invitationId,
          tenantId,
          isAccepted: false,
          expiresAt: { gt: new Date() },
        },
      });

      if (!invitation) {
        return false;
      }

      return await this.sendInvitationEmail(invitation, inviterName, tenantName, baseUrl);
    } catch (error) {
      logger.error('Failed to resend invitation:', error as Error);
      return false;
    }
  }

  /**
   * Clean up expired invitations
   */
  async cleanupExpiredInvitations(): Promise<number> {
    try {
      const result = await prisma.userInvitation.deleteMany({
        where: {
          isAccepted: false,
          expiresAt: { lte: new Date() },
        },
      });

      return result.count;
    } catch (error) {
      logger.error('Failed to cleanup expired invitations:', error as Error);
      return 0;
    }
  }

  /**
   * Format expiration time for display
   */
  private formatExpirationTime(expiresAt: Date): string {
    const now = new Date();
    const diffMs = expiresAt.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      return 'expired';
    } else if (diffDays === 1) {
      return '1 day';
    } else {
      return `${diffDays} days`;
    }
  }
}

// Export singleton instance
export const invitationService = new InvitationService();
export default invitationService;
