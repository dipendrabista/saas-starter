/**
 * Register API Route
 *
 * Handles user registration and account creation.
 * Copy this file to your new project for authentication API.
 */

import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/auth';
import { validateRegisterData } from '@/lib/auth/validation';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validation = validateRegisterData(body);
    if (!validation.isValid) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Validation failed', 
          details: validation.errors 
        },
        { status: 400 }
      );
    }

    const { 
      name, 
      email, 
      password, 
      projectSlug, 
      organizationSlug,
      projectName,
      organizationName 
    } = body;

    // Register user
    const result = await authService.registerUser({
      name,
      email,
      password,
      projectSlug,
      organizationSlug,
      projectName,
      organizationName
    });

    if (!result.success) {
      return NextResponse.json(
        { 
          success: false, 
          error: result.error || 'Registration failed' 
        },
        { status: 400 }
      );
    }

    // Set HTTP-only cookies for tokens
    const response = NextResponse.json({
      success: true,
      user: result.user,
      message: 'Registration successful'
    });

    // Set access token cookie
    response.cookies.set('auth-token', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60, // 15 minutes
      path: '/'
    });

    // Set refresh token cookie
    response.cookies.set('refresh-token', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}
