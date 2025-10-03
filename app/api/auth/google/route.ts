/**
 * Google OAuth Authentication API Route
 *
 * Handles Google OAuth authentication flow
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { AUDIT_EVENTS } from '@/lib/audit/types';

const prisma = new PrismaClient();

// Google OAuth verification function
async function verifyGoogleCode(code: string): Promise<{
  email: string;
  name: string;
  picture?: string;
}> {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  // Get the current origin from the request
  const origin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const redirectUri = process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI || origin;

  if (!clientId || !clientSecret) {
    // Fallback to demo mode if credentials not configured
    console.warn('Google OAuth credentials not configured. Using demo mode.');
    return {
      email: 'demo@gmail.com',
      name: 'Demo User',
      picture: 'https://via.placeholder.com/150',
    };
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
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenResponse.ok) {
    throw new Error('Failed to exchange authorization code for token');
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
    email: userInfo.email,
    name: userInfo.name,
    picture: userInfo.picture,
  };
}

// POST /api/auth/google - Handle Google OAuth callback
export async function POST(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    const body = await request.json();
    const { code } = body;

    if (!code) {
      return NextResponse.json(
        { success: false, error: 'Missing Google OAuth authorization code' },
        { status: 400 }
      );
    }

    // Verify the Google OAuth code and get user info
    let googleUserInfo;
    try {
      // Check if this is a demo code (fallback mode)
      if (code === 'demo-code') {
        googleUserInfo = {
          email: 'demo@gmail.com',
          name: 'Demo User',
          picture: 'https://via.placeholder.com/150',
        };
      } else {
        googleUserInfo = await verifyGoogleCode(code);
      }
    } catch (error) {
      console.error('Google OAuth verification failed:', error);
      return NextResponse.json(
        { success: false, error: 'Invalid Google OAuth code' },
        { status: 400 }
      );
    }

    const { email, name, picture } = googleUserInfo;

    // Check if user already exists
    let user = await prisma.user.findUnique({
      where: { email },
      include: {
        tenant: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (user) {
      // User exists, check if they're active
      if (!user.isActive) {
        await audit.logAuth(
          auditContext,
          AUDIT_EVENTS.AUTH.LOGIN_FAILED,
          false,
          {
            reason: 'Account inactive',
            email,
            provider: 'google',
          }
        );

        return NextResponse.json(
          {
            success: false,
            error: 'Account is inactive. Please contact support.',
          },
          { status: 403 }
        );
      }

      // Update last login time
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      // Log successful login
      await audit.logAuth(auditContext, AUDIT_EVENTS.AUTH.LOGIN, true, {
        userId: user.id,
        userRole: user.role,
        provider: 'google',
      });

      // Generate simple token (for testing)
      const tokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60, // 24 hours
      };

      const accessToken = Buffer.from(JSON.stringify(tokenPayload)).toString(
        'base64'
      );

      return NextResponse.json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          emailVerified: user.emailVerified,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          projectId: user.projectId,
          organizationId: user.organizationId,
          tenantId: user.tenantId,
          tenant: user.tenant,
        },
        accessToken,
        message: 'Login successful',
      });
    } else {
      // User doesn't exist, create new user
      // First, find or create a default tenant
      let tenant = await prisma.tenant.findFirst({
        where: { isActive: true },
      });

      if (!tenant) {
        // Create default tenant if none exists
        tenant = await prisma.tenant.create({
          data: {
            name: 'Default Organization',
            slug: 'default',
            isActive: true,
            settings: {
              allowRegistration: true,
              requireEmailVerification: false,
            },
          },
        });
      }

      // Create new user
      const newUser = await prisma.user.create({
        data: {
          name,
          email,
          password: '', // No password for OAuth users
          role: 'USER',
          isActive: true,
          emailVerified: new Date(), // Google emails are pre-verified
          tenantId: tenant.id,
          avatar: picture,
        },
        include: {
          tenant: true,
        },
      });

      // Log user creation
      await audit.logUser(
        auditContext,
        AUDIT_EVENTS.USER.CREATED,
        newUser.id,
        newUser.name,
        {
          provider: 'google',
          email: newUser.email,
        }
      );

      // Log successful login
      await audit.logAuth(auditContext, AUDIT_EVENTS.AUTH.LOGIN, true, {
        userId: newUser.id,
        userRole: newUser.role,
        provider: 'google',
        isNewUser: true,
      });

      // Generate simple token (for testing)
      const tokenPayload = {
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role,
        tenantId: newUser.tenantId,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60, // 24 hours
      };

      const accessToken = Buffer.from(JSON.stringify(tokenPayload)).toString(
        'base64'
      );

      return NextResponse.json({
        success: true,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          isActive: newUser.isActive,
          emailVerified: newUser.emailVerified,
          createdAt: newUser.createdAt,
          updatedAt: newUser.updatedAt,
          projectId: newUser.projectId,
          organizationId: newUser.organizationId,
          tenantId: newUser.tenantId,
          tenant: newUser.tenant,
        },
        accessToken,
        message: 'Account created and login successful',
      });
    }
  } catch (error) {
    console.error('Google OAuth error:', error);
    return NextResponse.json(
      { success: false, error: 'Google authentication failed' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
