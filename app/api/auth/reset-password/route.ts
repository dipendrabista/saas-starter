import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

// Validation schema
const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
});

// Mock function to validate reset token
async function validateResetToken(token: string): Promise<{ valid: boolean; email?: string }> {
  try {
    // Mock token validation
    // In production, you would:
    // 1. Query your database for the token
    // 2. Check if token exists and hasn't expired
    // 3. Return the associated email if valid
    
    // For demo purposes, accept any token that's 32 characters long
    if (token && token.length === 32) {
      return { valid: true, email: 'test@example.com' }; // Mock email
    }
    
    return { valid: false };
  } catch (error) {
    console.error('Token validation error:', error);
    return { valid: false };
  }
}

// Mock function to update user password
async function updateUserPassword(email: string, hashedPassword: string): Promise<boolean> {
  try {
    // Mock password update
    // In production, you would:
    // 1. Find the user by email
    // 2. Update their password hash
    // 3. Invalidate any existing reset tokens
    
    console.log(`Password updated for user: ${email}`);
    console.log(`New password hash: ${hashedPassword}`);
    
    // For demo purposes, always return true
    return true;
  } catch (error) {
    console.error('Password update error:', error);
    return false;
  }
}

// Mock function to invalidate reset token
async function invalidateResetToken(token: string): Promise<void> {
  try {
    // Mock token invalidation
    // In production, you would:
    // 1. Delete the token from your database
    // 2. Or mark it as used/expired
    
    console.log(`Invalidated reset token: ${token}`);
  } catch (error) {
    console.error('Token invalidation error:', error);
  }
}

export async function POST(request: NextRequest) {
  try {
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

    // Validate reset token
    const tokenValidation = await validateResetToken(token);
    if (!tokenValidation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid or expired reset token',
        },
        { status: 400 }
      );
    }

    // Hash the new password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Update user password
    const passwordUpdated = await updateUserPassword(tokenValidation.email!, hashedPassword);
    if (!passwordUpdated) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to update password. Please try again later.',
        },
        { status: 500 }
      );
    }

    // Invalidate the reset token
    await invalidateResetToken(token);

    return NextResponse.json({
      success: true,
      message: 'Password has been reset successfully.',
    });

  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error. Please try again later.',
      },
      { status: 500 }
    );
  }
}
