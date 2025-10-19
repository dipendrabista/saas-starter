/**
 * Validate Reset Token API Route
 *
 * Validates password reset tokens from the database
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { AUDIT_EVENTS } from '@/lib/audit/types';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// GET /api/auth/validate-reset-token - Validate reset token
export async function GET(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          error: 'Reset token is required',
        },
        { status: 400 }
      );
    }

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
        AUDIT_EVENTS.AUTH.PASSWORD_RESET_REQUEST,
        false,
        {
          reason: 'Invalid reset token',
          token: token.substring(0, 8) + '...', // Log partial token for security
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
        AUDIT_EVENTS.AUTH.PASSWORD_RESET_REQUEST,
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
        AUDIT_EVENTS.AUTH.PASSWORD_RESET_REQUEST,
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

    // Log successful token validation
    await audit.logAuth(
      auditContext,
      AUDIT_EVENTS.AUTH.PASSWORD_RESET_REQUEST,
      true,
      {
        reason: 'Token validation successful',
        email: resetToken.email,
        userId: resetToken.user?.id,
      }
    );

    return NextResponse.json({
      success: true,
      message: 'Reset token is valid',
      user: {
        email: resetToken.email,
        name: resetToken.user?.name,
      },
    });
  } catch (error) {
    logger.error('Token validation error:', error as Error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
