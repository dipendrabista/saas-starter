/**
 * Google OAuth API Handler
 *
 * Reusable API route handler for Google OAuth authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  GoogleOAuthConfig,
  GoogleOAuthApiResponse,
  GoogleUserInfo,
} from './types';
import { getGoogleOAuthConfigFromEnv } from './config';
import { logger } from '@/lib/logger';

/**
 * Google OAuth verification function
 */
export async function verifyGoogleCode(
  code: string,
  config?: GoogleOAuthConfig
): Promise<GoogleUserInfo> {
  const oauthConfig = config || getGoogleOAuthConfigFromEnv();

  const { clientId, clientSecret, redirectUri } = oauthConfig;

  if (!clientId || !clientSecret) {
    throw new Error('Google OAuth credentials not configured');
  }

  // Exchange authorization code for access token
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code: code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri || 'http://localhost:3000',
    }),
  });

  if (!tokenResponse.ok) {
    const errorData = await tokenResponse.json().catch(() => ({}));
    throw new Error(
      `Failed to exchange authorization code: ${errorData.error_description || 'Unknown error'}`
    );
  }

  const tokenData = await tokenResponse.json();
  const { access_token } = tokenData;

  // Get user info from Google
  const userInfoResponse = await fetch(
    `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${access_token}`
  );

  if (!userInfoResponse.ok) {
    throw new Error('Failed to fetch user info from Google');
  }

  const userInfo = await userInfoResponse.json();

  return {
    id: userInfo.id,
    email: userInfo.email,
    name: userInfo.name,
    picture: userInfo.picture,
    verified_email: userInfo.verified_email,
    given_name: userInfo.given_name,
    family_name: userInfo.family_name,
    locale: userInfo.locale,
  };
}

/**
 * Create a simple JWT-like token (for demo purposes)
 * In production, use a proper JWT library like jsonwebtoken
 */
export function createSimpleToken(payload: any): string {
  const tokenPayload = {
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60, // 24 hours
  };

  return Buffer.from(JSON.stringify(tokenPayload)).toString('base64');
}

/**
 * Verify a simple token (for demo purposes)
 */
export function verifySimpleToken(token: string): unknown {
  try {
    const payload = JSON.parse(Buffer.from(token, 'base64').toString());

    // Check expiration
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      throw new Error('Token expired');
    }

    return payload;
  } catch (error) {
    throw new Error('Invalid token');
  }
}

/**
 * Generic user creation/update interface
 */
export interface UserService {
  findUserByEmail: (email: string) => Promise<any>;
  createUser: (userData: any) => Promise<any>;
  updateUser: (id: string, userData: any) => Promise<any>;
}

/**
 * Google OAuth API handler factory
 */
export function createGoogleOAuthHandler(userService?: UserService) {
  return async function handleGoogleOAuth(
    request: NextRequest,
    config?: GoogleOAuthConfig
  ): Promise<NextResponse<GoogleOAuthApiResponse>> {
    try {
      const body = await request.json();
      const { code } = body;

      if (!code) {
        return NextResponse.json(
          { success: false, error: 'Missing Google OAuth authorization code' },
          { status: 400 }
        );
      }

      // Handle demo mode
      if (code === 'demo-code') {
        const demoUser = {
          id: 'demo-user-id',
          name: 'Demo User',
          email: 'demo@gmail.com',
          picture: 'https://via.placeholder.com/150',
          role: 'member',
          isActive: true,
          emailVerified: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const accessToken = createSimpleToken({
          userId: demoUser.id,
          email: demoUser.email,
          role: demoUser.role,
        });

        return NextResponse.json({
          success: true,
          user: demoUser,
          accessToken,
          message: 'Demo authentication successful',
        });
      }

      // Verify the Google OAuth code and get user info
      const googleUserInfo = await verifyGoogleCode(code, config);

      // If no user service provided, return basic response
      if (!userService) {
        const accessToken = createSimpleToken({
          userId: googleUserInfo.id,
          email: googleUserInfo.email,
          name: googleUserInfo.name,
        });

        return NextResponse.json({
          success: true,
          user: {
            id: googleUserInfo.id,
            name: googleUserInfo.name,
            email: googleUserInfo.email,
            picture: googleUserInfo.picture,
            role: 'member',
            isActive: true,
            emailVerified: googleUserInfo.verified_email ? new Date() : null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          accessToken,
          message: 'Google authentication successful',
        });
      }

      // Check if user already exists
      let user = await userService.findUserByEmail(googleUserInfo.email);

      if (user) {
        // User exists, update last login
        user = await userService.updateUser(user.id, {
          lastLoginAt: new Date(),
        });

        const accessToken = createSimpleToken({
          userId: user.id,
          email: user.email,
          role: user.role,
        });

        return NextResponse.json({
          success: true,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            picture: user.picture,
            role: user.role,
            isActive: user.isActive,
            emailVerified: user.emailVerified,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
          },
          accessToken,
          message: 'Login successful',
        });
      } else {
        // User doesn't exist, create new user
        const newUser = await userService.createUser({
          name: googleUserInfo.name,
          email: googleUserInfo.email,
          picture: googleUserInfo.picture,
          role: 'member',
          isActive: true,
          emailVerified: googleUserInfo.verified_email ? new Date() : null,
        });

        const accessToken = createSimpleToken({
          userId: newUser.id,
          email: newUser.email,
          role: newUser.role,
        });

        return NextResponse.json({
          success: true,
          user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            picture: newUser.picture,
            role: newUser.role,
            isActive: newUser.isActive,
            emailVerified: newUser.emailVerified,
            createdAt: newUser.createdAt,
            updatedAt: newUser.updatedAt,
          },
          accessToken,
          message: 'Account created and login successful',
        });
      }
    } catch (error) {
      logger.error('Google OAuth error:', error as Error);

      const errorMessage =
        (error as any)?.message || 'Google authentication failed';

      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 500 }
      );
    }
  };
}

/**
 * Middleware for validating Google OAuth requests
 */
export function validateGoogleOAuthRequest(request: NextRequest): {
  isValid: boolean;
  error?: string;
} {
  const contentType = request.headers.get('content-type');

  if (!contentType?.includes('application/json')) {
    return { isValid: false, error: 'Content-Type must be application/json' };
  }

  return { isValid: true };
}

/**
 * CORS headers for Google OAuth API
 */
export const GOOGLE_OAUTH_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

/**
 * Handle CORS preflight requests
 */
export function handleCORS(request: NextRequest): NextResponse | null {
  if (request.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 200,
      headers: GOOGLE_OAUTH_CORS_HEADERS,
    });
  }

  return null;
}

/**
 * Complete Google OAuth API route handler
 */
export async function handleGoogleOAuthRoute(
  request: NextRequest,
  userService?: UserService,
  config?: GoogleOAuthConfig
): Promise<NextResponse<GoogleOAuthApiResponse>> {
  // Handle CORS
  const corsResponse = handleCORS(request);
  if (corsResponse) return corsResponse;

  // Validate request
  const validation = validateGoogleOAuthRequest(request);
  if (!validation.isValid) {
    return NextResponse.json(
      { success: false, error: validation.error },
      { status: 400 }
    );
  }

  // Create and use handler
  const handler = createGoogleOAuthHandler(userService);
  return handler(request, config);
}
