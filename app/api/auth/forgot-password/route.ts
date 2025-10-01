import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Validation schema
const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

// Mock email service (replace with actual email service like SendGrid, Resend, etc.)
const sendPasswordResetEmail = async (email: string, resetToken: string): Promise<boolean> => {
  try {
    // In a real application, you would:
    // 1. Generate a secure reset token
    // 2. Store it in the database with expiration
    // 3. Send email using a service like SendGrid, Resend, or Nodemailer
    
    console.log(`Password reset email would be sent to: ${email}`);
    console.log(`Reset token: ${resetToken}`);
    console.log(`Reset URL: ${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/reset-password?token=${resetToken}`);
    
    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // For demo purposes, always return true
    // In production, handle actual email sending errors
    return true;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    return false;
  }
};

// Generate a secure reset token
const generateResetToken = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

export async function POST(request: NextRequest) {
  try {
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

    // In a real application, you would:
    // 1. Check if user exists in database
    // 2. Generate reset token
    // 3. Store token in database with expiration (e.g., 1 hour)
    // 4. Send email with reset link
    
    // For demo purposes, we'll simulate this process
    const userExists = await checkUserExists(email);
    
    if (!userExists) {
      // For security, don't reveal if email exists or not
      // Always return success to prevent email enumeration attacks
      return NextResponse.json({
        success: true,
        message: 'If an account with that email exists, we have sent a password reset link.',
      });
    }

    // Generate reset token
    const resetToken = generateResetToken();
    
    // In production, store this token in database with expiration
    // await storeResetToken(email, resetToken, new Date(Date.now() + 3600000)); // 1 hour
    
    // Send password reset email
    const emailSent = await sendPasswordResetEmail(email, resetToken);
    
    if (!emailSent) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to send password reset email. Please try again later.',
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Password reset email sent successfully.',
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error. Please try again later.',
      },
      { status: 500 }
    );
  }
}

// Mock function to check if user exists
// In production, this would query your database
async function checkUserExists(email: string): Promise<boolean> {
  // Mock user database check
  const mockUsers = [
    'test@example.com',
    'admin@example.com',
    'user@example.com',
  ];
  
  return mockUsers.includes(email.toLowerCase());
}

// Mock function to store reset token in database
// In production, this would store the token with expiration in your database
async function storeResetToken(email: string, token: string, expiresAt: Date): Promise<void> {
  // Implementation would depend on your database setup
  // Example with Prisma:
  // await prisma.passwordResetToken.create({
  //   data: {
  //     email,
  //     token,
  //     expiresAt,
  //   },
  // });
  console.log(`Storing reset token for ${email}: ${token}, expires at: ${expiresAt}`);
}
