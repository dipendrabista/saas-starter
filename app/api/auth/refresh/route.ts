/**
 * Refresh Token API Route
 *
 * Handles token refresh using refresh token
 */

import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/auth/auth.service';
import { logger } from '@/lib/logger';

// POST /api/auth/refresh - Refresh access token
export async function POST(request: NextRequest) {
  try {
    // Get refresh token from cookies
    const refreshToken = request.cookies.get('refresh_token')?.value;

    if (!refreshToken) {
      return NextResponse.json(
        { success: false, error: 'Refresh token not found' },
        { status: 401 }
      );
    }

    // Attempt to refresh the token
    const result = await authService.refreshToken(refreshToken);

    // Set domain for cookie operations
    const cookieDomain =
      process.env.NODE_ENV === 'production'
        ? `.${process.env.APP_DOMAIN || 'yourapp.com'}`
        : '.localhost';

    if (!result.success) {
      // Clear invalid refresh token
      const response = NextResponse.json(
        { success: false, error: result.error },
        { status: 401 }
      );

      response.cookies.set('refresh_token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 0,
        path: '/',
        domain: cookieDomain,
      });

      return response;
    }

    // Set new access token cookie
    const response = NextResponse.json({
      success: true,
      message: 'Token refreshed successfully',
    });

    response.cookies.set('access_token', result.accessToken!, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60, // 15 minutes
      path: '/',
      domain: cookieDomain,
    });

    return response;
  } catch (error: unknown) {
    logger.error('Token refresh error:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Token refresh failed' },
      { status: 500 }
    );
  }
}
