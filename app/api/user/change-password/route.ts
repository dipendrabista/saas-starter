import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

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

// Mock function to verify current password
// In production, this would check the current password against the stored hash
async function verifyCurrentPassword(userId: string, currentPassword: string): Promise<boolean> {
  try {
    // Mock password verification
    // In production, you would:
    // 1. Get the user from database
    // 2. Compare the current password with the stored hash using bcrypt
    
    // For demo purposes, accept any current password
    return true;
  } catch (error) {
    console.error('Password verification error:', error);
    return false;
  }
}

// Mock function to update user password
// In production, this would update the password hash in your database
async function updateUserPassword(userId: string, hashedPassword: string): Promise<boolean> {
  try {
    // Mock password update
    // In production, you would:
    // 1. Find the user by ID
    // 2. Update their password hash
    // 3. Invalidate any existing sessions if needed
    
    console.log(`Updating password for user ${userId}`);
    console.log(`New password hash: ${hashedPassword}`);
    
    // For demo purposes, always return true
    return true;
  } catch (error) {
    console.error('Password update error:', error);
    return false;
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validationResult = changePasswordSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: validationResult.error.errors[0]?.message || 'Invalid input',
        },
        { status: 400 }
      );
    }

    const { currentPassword, newPassword } = validationResult.data;

    // In production, you would:
    // 1. Get the user ID from the JWT token or session
    // 2. Verify the current password
    // 3. Hash the new password
    // 4. Update the user's password
    
    // For demo purposes, we'll use a mock user ID
    const userId = 'mock-user-id';
    
    // Verify current password
    const isCurrentPasswordValid = await verifyCurrentPassword(userId, currentPassword);
    if (!isCurrentPasswordValid) {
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
    const updated = await updateUserPassword(userId, hashedPassword);
    
    if (!updated) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to update password. Please try again later.',
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Password updated successfully.',
    });

  } catch (error) {
    console.error('Password change error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error. Please try again later.',
      },
      { status: 500 }
    );
  }
}
