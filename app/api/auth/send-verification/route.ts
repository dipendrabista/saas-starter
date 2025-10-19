/**
 * Send Email Verification API
 *
 * Handles sending email verification emails
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { generateVerificationToken, createVerificationLink } from '@/lib/email-verification/utils';
import { EmailService } from '@/lib/email-verification/email-service';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

const sendVerificationSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = sendVerificationSchema.parse(body);

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if user is already verified
    if (user.emailVerified) {
      return NextResponse.json(
        { success: false, error: 'Email is already verified' },
        { status: 400 }
      );
    }

    // Generate verification token
    const token = generateVerificationToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Store verification token in database
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token: token,
        expires: expiresAt,
      },
    });

    // Create verification link
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const verificationUrl = createVerificationLink(token, baseUrl);

    // Send verification email
    const emailService = new EmailService();
    await emailService.sendVerificationEmail({
      to: email,
      name: user.name || 'User',
      verificationUrl,
      expiresAt,
      baseUrl,
    });

    return NextResponse.json({
      success: true,
      message: 'Verification email sent successfully',
    });
  } catch (error) {
    logger.error('Send verification email error:', error as Error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request data',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to send verification email' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
