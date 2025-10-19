/**
 * Forgot Password API Route
 *
 * Database-driven forgot password functionality with email integration
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { AUDIT_EVENTS } from '@/lib/audit/types';
import { emailService } from '@/lib/email/service';
import crypto from 'crypto';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// Validation schema
const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

// Generate a secure reset token
const generateResetToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

// POST /api/auth/forgot-password - Request password reset
export async function POST(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    const body = await request.json();

    // Validate input
    const validationResult = forgotPasswordSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: validationResult.error.errors[0]?.message || 'Invalid input',
        },
        { status: 400 }
      );
    }

    const { email } = validationResult.data;

    // Check if user exists in database
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    // For security, don't reveal if email exists or not
    // Always return success to prevent email enumeration attacks
    if (!user) {
      // Log failed password reset attempt
      await audit.logAuth(
        auditContext,
        AUDIT_EVENTS.AUTH.PASSWORD_RESET_REQUEST,
        false,
        {
          reason: 'User not found',
          email,
        }
      );

      return NextResponse.json({
        success: true,
        message:
          'If an account with that email exists, we have sent a password reset link.',
      });
    }

    // Check if user is active
    if (!user.isActive) {
      await audit.logAuth(
        auditContext,
        AUDIT_EVENTS.AUTH.PASSWORD_RESET_REQUEST,
        false,
        {
          reason: 'Account inactive',
          email,
          userId: user.id,
        }
      );

      return NextResponse.json({
        success: true,
        message:
          'If an account with that email exists, we have sent a password reset link.',
      });
    }

    // Generate reset token
    const resetToken = generateResetToken();
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour from now

    // Store reset token in database
    await prisma.passwordResetToken.upsert({
      where: { email: email.toLowerCase() },
      update: {
        token: resetToken,
        expiresAt,
        createdAt: new Date(),
      },
      create: {
        email: email.toLowerCase(),
        token: resetToken,
        expiresAt,
      },
    });

    // Send password reset email
    try {
      await emailService.sendPasswordResetEmail({
        email: user.email,
        userName: user.name || user.email,
        resetUrl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/reset-password?token=${resetToken}`,
        expiresIn: '1 hour',
        tenantName: user.tenant?.name || 'Your Organization',
      });

      // Log successful password reset request
      await audit.logAuth(
        auditContext,
        AUDIT_EVENTS.AUTH.PASSWORD_RESET_REQUEST,
        true,
        {
          userId: user.id,
          email,
          tenantId: user.tenantId,
        }
      );

      return NextResponse.json({
        success: true,
        message: 'Password reset email sent successfully.',
      });
    } catch (emailError) {
      logger.error('Error sending password reset email:', emailError);

      // Log email sending failure
      await audit.logAuth(
        auditContext,
        AUDIT_EVENTS.AUTH.PASSWORD_RESET_REQUEST,
        false,
        {
          reason: 'Email sending failed',
          email,
          userId: user.id,
        }
      );

      return NextResponse.json(
        {
          success: false,
          error: 'Failed to send password reset email. Please try again later.',
        },
        { status: 500 }
      );
    }
  } catch (error) {
    logger.error('Forgot password error:', error as Error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error. Please try again later.',
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
