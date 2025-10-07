/**
 * Login API Route
 *
 * Handles user login and returns JWT tokens
 */

import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/auth/auth.service';
import { withOptionalAuth } from '@/lib/auth/middleware';

// POST /api/auth/login - User login
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Attempt login
    const result = await authService.login({ email, password });

    if (!result.success) {
      // Handle email verification requirement
      if (result.requiresVerification) {
        return NextResponse.json(
          { 
            success: false, 
            error: result.error,
            requiresVerification: true,
            email: result.email,
            redirectTo: `/auth/verify-email?email=${encodeURIComponent(result.email)}`
          },
          { status: 401 }
        );
      }
      
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 401 }
      );
    }

    // Set HTTP-only cookies for tokens
    const response = NextResponse.json({
      success: true,
      user: result.user,
      message: result.message,
    });

    // Return tokens in JSON response for localStorage authentication
    return NextResponse.json({
      success: true,
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      message: 'Login successful',
    });
  } catch (error: any) {
    console.error('Login API error:', error);
    return NextResponse.json(
      { success: false, error: 'Login failed' },
      { status: 500 }
    );
  }
}
