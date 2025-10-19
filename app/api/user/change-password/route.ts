import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { AUDIT_EVENTS } from '@/lib/audit/types';
import { withAuth } from '@/lib/auth/middleware';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// Validation schema
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
});

// Verify current password against stored hash
async function verifyCurrentPassword(userId: string, currentPassword: string): Promise<boolean> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { password: true },
    });

    if (!user || !user.password) {
      return false;
    }

    return await bcrypt.compare(currentPassword, user.password);
  } catch (error) {
    logger.error('Password verification error:', error as Error);
    return false;
  }
}

// Update user password in database
async function updateUserPassword(userId: string, hashedPassword: string): Promise<boolean> {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
    
    return true;
  } catch (error) {
    logger.error('Password update error:', error as Error);
    return false;
  }
}

export const PUT = withAuth(async (request: NextRequest, { user }: any) => {
  try {
    const body = await request.json();

    // Create audit context
    const auditContext = createAuditContextFromHeaders(request, user);

    // Validate input
    const validationResult = changePasswordSchema.safeParse(body);
    if (!validationResult.success) {
      // Log validation failure
      await audit.logDataModification(
        auditContext,
        'user.password.change.validation_failed',
        {
          userId: user.id,
          error: validationResult.error.errors[0]?.message,
          success: false,
        }
      );

      return NextResponse.json(
        {
          success: false,
          error: validationResult.error.errors[0]?.message || 'Invalid input',
        },
        { status: 400 }
      );
    }

    const { currentPassword, newPassword } = validationResult.data;

    // Verify current password
    const isCurrentPasswordValid = await verifyCurrentPassword(
      user.id,
      currentPassword
    );

    if (!isCurrentPasswordValid) {
      // Log failed password verification (security event)
      await audit.logAuth(auditContext, 'user.password.verification_failed', {
        userId: user.id,
        reason: 'Incorrect current password',
        success: false,
        severity: 'HIGH',
      });

      return NextResponse.json(
        {
          success: false,
          error: 'Current password is incorrect',
        },
        { status: 400 }
      );
    }

    // Hash the new password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update user password
    const updated = await updateUserPassword(user.id, hashedPassword);

    if (!updated) {
      // Log update failure
      await audit.logError(
        auditContext,
        'user.password.change.failed',
        new Error('Password update failed'),
        {
          userId: user.id,
        }
      );

      return NextResponse.json(
        {
          success: false,
          error: 'Failed to update password. Please try again later.',
        },
        { status: 500 }
      );
    }

    // Log successful password change (critical security event)
    await audit.logAuth(auditContext, AUDIT_EVENTS.USER.PASSWORD_CHANGED, {
      userId: user.id,
      success: true,
      severity: 'HIGH',
      requiresNotification: true,
    });

    return NextResponse.json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    logger.error('Password change error:', error as Error);

    // Log error
    try {
      const auditContext = createAuditContextFromHeaders(request);
      await audit.logError(
        auditContext,
        'user.password.change.error',
        error as Error,
        { userId: (error as any).userId }
      );
    } catch (auditError) {
      logger.error('Failed to log audit error:', auditError);
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error. Please try again later.',
      },
      { status: 500 }
    );
  }
});
