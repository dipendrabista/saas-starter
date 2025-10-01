import { NextRequest, NextResponse } from 'next/server';

// Mock function to validate reset token
// In production, this would check your database for valid tokens
async function validateResetToken(token: string): Promise<boolean> {
  try {
    // Mock token validation
    // In production, you would:
    // 1. Query your database for the token
    // 2. Check if token exists and hasn't expired
    // 3. Return true if valid, false otherwise
    
    // For demo purposes, accept any token that's 32 characters long
    if (token && token.length === 32) {
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Token validation error:', error);
    return false;
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          error: 'Token is required',
        },
        { status: 400 }
      );
    }

    const isValid = await validateResetToken(token);

    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid or expired token',
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Token is valid',
    });

  } catch (error) {
    console.error('Token validation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
