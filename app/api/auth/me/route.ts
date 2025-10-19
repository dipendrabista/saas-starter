/**
 * Current User API Route
 *
 * Returns the current authenticated user's information
 */

import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/middleware';
import { authService } from '@/lib/auth/auth.service';
import { setCorsHeaders, handleCors } from '@/lib/cors';
import { logger } from '@/lib/logger';

// Handle CORS preflight
export async function OPTIONS(request: NextRequest) {
  return handleCors(request);
}

// GET /api/auth/me - Get current user
export const GET = withAuth(
  async (request, authContext) => {
    try {
      const user = await authService.getUserProfile(authContext.user.id);

      if (!user) {
        const response = NextResponse.json(
          { success: false, error: 'User not found' },
          { status: 404 }
        );
        return setCorsHeaders(response, request);
      }

      const response = NextResponse.json({
        success: true,
        user,
      });
      return setCorsHeaders(response, request);
    } catch (error: unknown) {
      logger.error('Get current user error:', error as Error);
      const response = NextResponse.json(
        { success: false, error: 'Failed to get user information' },
        { status: 500 }
      );
      return setCorsHeaders(response, request);
    }
  },
  { requiredRole: 'USER' }
);
