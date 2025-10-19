/**
 * Reset Password API Route
 *
 * Database-driven password reset functionality
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { AUDIT_EVENTS } from '@/lib/audit/types';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// Validation schema
const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain uppercase, lowercase, number, and special character'
    ),
});

// POST /api/auth/reset-password - Reset password
export async function POST(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    const body = await request.json();

    // Validate input
    const validationResult = resetPasswordSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: validationResult.error.errors[0]?.message || 'Invalid input',
        },
        { status: 400 }
      );
    }

    const { token, password } = validationResult.data;

    // Find the reset token in database
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            isActive: true,
          },
        },
      },
    });

    if (!resetToken) {
      // Log invalid token attempt
      await audit.logAuth(
        auditContext,
        AUDIT_EVENTS.AUTH.PASSWORD_RESET,
        false,
        {
          reason: 'Invalid reset token',
          token: token.substring(0, 8) + '...',
        }
      );

      return NextResponse.json({
        success: false,
        error: 'Invalid or expired reset token',
      });
    }

    // Check if token has expired
    if (resetToken.expiresAt < new Date()) {
      // Delete expired token
      await prisma.passwordResetToken.delete({
        where: { token },
      });

      // Log expired token attempt
      await audit.logAuth(
        auditContext,
        AUDIT_EVENTS.AUTH.PASSWORD_RESET,
        false,
        {
          reason: 'Expired reset token',
          email: resetToken.email,
        }
      );

      return NextResponse.json({
        success: false,
        error: 'Reset token has expired',
      });
    }

    // Check if user is still active
    if (!resetToken.user?.isActive) {
      // Log inactive user attempt
      await audit.logAuth(
        auditContext,
        AUDIT_EVENTS.AUTH.PASSWORD_RESET,
        false,
        {
          reason: 'User account inactive',
          email: resetToken.email,
          userId: resetToken.user?.id,
        }
      );

      return NextResponse.json({
        success: false,
        error: 'User account is inactive',
      });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Update user password in database
    await prisma.user.update({
      where: { id: resetToken.user.id },
      data: {
        password: hashedPassword,
        updatedAt: new Date(),
      },
    });

    // Delete the used reset token
    await prisma.passwordResetToken.delete({
      where: { token },
    });

    // Log successful password reset
    await audit.logAuth(auditContext, AUDIT_EVENTS.AUTH.PASSWORD_RESET, true, {
      userId: resetToken.user.id,
      email: resetToken.email,
      tenantId: resetToken.user.tenantId,
    });

    return NextResponse.json({
      success: true,
      message: 'Password has been reset successfully',
    });
  } catch (error) {
    logger.error('Reset password error:', error as Error);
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
