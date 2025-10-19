import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { AUDIT_EVENTS } from '@/lib/audit/types';
import { withAuth } from '@/lib/auth/middleware';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// Validation schema - only name can be updated
const profileUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  // Email is not included since it cannot be changed
});

// Update user profile in database
async function updateUserProfile(
  userId: string,
  data: { name: string }
): Promise<{ success: boolean; oldName?: string }> {
  try {
    // Get old name for audit trail
    const oldUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });

    // Update user profile
    await prisma.user.update({
      where: { id: userId },
      data: { name: data.name },
    });

    return { success: true, oldName: oldUser?.name || '' };
  } catch (error) {
    logger.error('Profile update error:', error as Error);
    return { success: false };
  }
}

export const PUT = withAuth(async (request: NextRequest, { user }: any) => {
  try {
    const body = await request.json();

    // Create audit context
    const auditContext = createAuditContextFromHeaders(request, user);

    // Validate input
    const validationResult = profileUpdateSchema.safeParse(body);
    if (!validationResult.success) {
      // Log validation failure
      await audit.logDataModification(
        auditContext,
        'user.profile.update.validation_failed',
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

    const { name } = validationResult.data;

    // Update user profile
    const result = await updateUserProfile(user.id, { name });

    if (!result.success) {
      // Log update failure
      await audit.logError(
        auditContext,
        'user.profile.update.failed',
        new Error('Profile update failed'),
        {
          userId: user.id,
          attemptedName: name,
        }
      );

      return NextResponse.json(
        {
          success: false,
          error: 'Failed to update profile. Please try again later.',
        },
        { status: 500 }
      );
    }

    // Log successful profile update
    await audit.logDataModification(
      auditContext,
      AUDIT_EVENTS.USER.PROFILE_UPDATED,
      {
        userId: user.id,
        oldName: result.oldName,
        newName: name,
        changes: ['name'],
        success: true,
      }
    );

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully.',
    });
  } catch (error) {
    logger.error('Profile update error:', error as Error);

    // Log error
    try {
      const auditContext = createAuditContextFromHeaders(request);
      await audit.logError(
        auditContext,
        'user.profile.update.error',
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
