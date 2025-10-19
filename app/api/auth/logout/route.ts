/**
 * Logout API Route
 *
 * Handles user logout and token invalidation
 */

import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/middleware';
import { authService } from '@/lib/auth/auth.service';
import { logger } from '@/lib/logger';

// POST /api/auth/logout - User logout
export const POST = withAuth(
  async (request, authContext) => {
    try {
      // Get refresh token from cookies
      const refreshToken = request.cookies.get('refresh_token')?.value;

      if (refreshToken) {
        await authService.logout(refreshToken);
      }

      // Clear cookies
      const response = NextResponse.json({
        success: true,
        message: 'Logout successful',
      });

      // Set domain for cookie clearing to match cookie setting
      const cookieDomain =
        process.env.NODE_ENV === 'production'
          ? `.${process.env.APP_DOMAIN || 'yourapp.com'}`
          : '.localhost';

      response.cookies.set('access_token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 0,
        path: '/',
        domain: cookieDomain,
      });

      response.cookies.set('refresh_token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 0,
        path: '/',
        domain: cookieDomain,
      });

      return response;
    } catch (error: unknown) {
      logger.error('Logout error:', error as Error);
      return NextResponse.json(
        { success: false, error: 'Logout failed' },
        { status: 500 }
      );
    }
  },
  { requiredRole: 'USER' }
);
