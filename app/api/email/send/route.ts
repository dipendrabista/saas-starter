/**
 * Email Send API Route
 * 
 * API route for sending emails using the email service.
 * Supports various email templates and providers.
 */

import { NextRequest, NextResponse } from 'next/server';
import { emailService } from '@/lib/email';
import { EmailTemplate } from '@/lib/email/types';
import { z } from 'zod';
import { logger } from '@/lib/logger';

// Validation schema for email send request
const sendEmailSchema = z.object({
  template: z.enum(['welcome', 'password-reset', 'user-invitation']),
  to: z.string().email(),
  data: z.record(z.any()),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { template, to, data } = sendEmailSchema.parse(body);

    // Send email using the email service
    await emailService.sendEmail(template, to, data);

    return NextResponse.json(
      { success: true, message: 'Email sent successfully' },
      { status: 200 }
    );
  } catch (error) {
    logger.error('Error sending email:', error as Error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 }
    );
  }
}
