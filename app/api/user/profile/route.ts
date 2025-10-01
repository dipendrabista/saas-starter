import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Validation schema
const profileUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  email: z.string().email('Invalid email address'),
});

// Mock function to update user profile
// In production, this would update the user in your database
async function updateUserProfile(
  userId: string,
  data: { name: string; email: string }
): Promise<boolean> {
  try {
    // Mock profile update
    // In production, you would:
    // 1. Find the user by ID
    // 2. Update their name and email
    // 3. Handle email uniqueness validation

    console.log(`Updating profile for user ${userId}:`, data);

    // For demo purposes, always return true
    return true;
  } catch (error) {
    console.error('Profile update error:', error);
    return false;
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validationResult = profileUpdateSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: validationResult.error.errors[0]?.message || 'Invalid input',
        },
        { status: 400 }
      );
    }

    const { name, email } = validationResult.data;

    // In production, you would:
    // 1. Get the user ID from the JWT token or session
    // 2. Check if the email is already taken by another user
    // 3. Update the user profile

    // For demo purposes, we'll use a mock user ID
    const userId = 'mock-user-id';

    const updated = await updateUserProfile(userId, { name, email });

    if (!updated) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to update profile. Please try again later.',
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully.',
    });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error. Please try again later.',
      },
      { status: 500 }
    );
  }
}
