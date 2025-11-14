/**
 * Login API Route
 *
 * Handles user login and returns JWT tokens
 *
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: User login
 *     description: Authenticate user with email and password, returns JWT tokens
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User email address
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 description: User password
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *                 accessToken:
 *                   type: string
 *                   description: JWT access token
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 refreshToken:
 *                   type: string
 *                   description: JWT refresh token
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 message:
 *                   type: string
 *                   example: Login successful
 *       401:
 *         description: Authentication failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/auth/auth.service';
import { withOptionalAuth } from '@/lib/auth/middleware';
import { audit } from '@/lib/audit';
import { createAuditContextFromRequest } from '@/lib/audit/helpers';
import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

// POST /api/auth/login - User login
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, rememberMe } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Attempt login
    const result = await authService.login({ email, password, rememberMe });

    if (!result.success) {
      // Log failed login attempt
      const context = createAuditContextFromRequest(request, {
        id: 'anonymous',
        name: email,
        email: email,
      });

      await audit.logAuth(context, 'user.login_failed', {
        method: 'email',
        reason: result.error || 'Invalid credentials',
        requiresVerification: result.requiresVerification,
      });

      // Handle email verification requirement
      if (result.requiresVerification) {
        return NextResponse.json(
          {
            success: false,
            error: result.error,
            requiresVerification: true,
            email: result.email,
            redirectTo: `/auth/verify-email?email=${encodeURIComponent(result.email || '')}`,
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

    // Set user email cookie for maintenance mode bypass checking
    if (result.user?.email) {
      response.cookies.set('user_email', result.user.email, {
        httpOnly: false, // Allow client-side access for maintenance mode
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60, // 7 days
        path: '/',
      });
    }

    // Initialize onboarding for new users (created within last 24 hours)
    if (result.user?.createdAt && new Date(result.user.createdAt) > new Date(Date.now() - 24 * 60 * 60 * 1000)) {
      try {
        const { onboardingService } = await import('@/lib/onboarding/onboarding.service');
        await onboardingService.initializeUserOnboarding(result.user.id);
      } catch (error) {
        logger.error('Failed to initialize user onboarding', error);
        // Don't fail login if onboarding initialization fails
      }
    }

    // Log successful login
    const context = createAuditContextFromRequest(request, {
      id: result.user?.id || 'unknown',
      name: result.user?.name || undefined,
      email: result.user?.email || undefined,
      role: result.user?.role || undefined,
      tenantId: result.user?.tenantId || undefined,
    });
    await audit.logAuth(context, 'user.login', {
      method: 'email',
      success: true,
    });

    // Check for tenant subdomain and redirect logic
    const host = request.headers.get('host') || '';
    const isMainDomain = host === 'localhost:3000' || host === '127.0.0.1:3000';
    const subdomain = host.includes('.localhost:3000')
      ? host.split('.localhost:3000')[0]
      : null;

    let redirectTo = '/dashboard';
    let tenantSubdomain: string | null = null;

    // Get tenant subdomain if user has a tenant
    if (result.user?.tenantId) {
      const tenant = await prisma.tenant.findUnique({
        where: { id: result.user.tenantId },
        select: { subdomain: true },
      });
      tenantSubdomain = tenant?.subdomain || null;
    }

    logger.info('Email Login - Domain detection:', {
      host,
      isMainDomain,
      subdomain,
      userRole: result.user?.role,
      tenantSubdomain,
    });

    // Handle redirect based on domain and user role
    if (result.user?.role === 'super_admin') {
      // Super Admin can access any page - default to dashboard
      redirectTo = '/dashboard';
    } else if (
      isMainDomain &&
      (result.user?.role === 'tenant_admin' || result.user?.role === 'tenant_admin')
    ) {
      // Tenant Admin logging in on main domain - redirect to tenant subdomain
      if (tenantSubdomain) {
        const authParams = new URLSearchParams({
          access_token: result.accessToken || '',
          refresh_token: result.refreshToken || '',
          user_data: JSON.stringify(result.user),
          auth_timestamp: Date.now().toString(),
          auth_method: 'email',
        });
        redirectTo = `http://${tenantSubdomain}.localhost:3000/auth/callback?${authParams.toString()}`;
        logger.info(
          'Email Login - Redirecting to tenant subdomain:',
          redirectTo
        );
      } else {
        redirectTo = '/setup/organization';
        logger.info('Email Login - No tenant found, redirecting to setup');
      }
    } else if (
      subdomain &&
      (result.user?.role === 'tenant_admin' || result.user?.role === 'tenant_admin')
    ) {
      // Admin logging in on subdomain - check if they belong to this tenant
      if (subdomain === tenantSubdomain) {
        // User belongs to this tenant, go to dashboard
        redirectTo = '/dashboard';
        logger.info(
          'Email Login - User belongs to this tenant, redirecting to dashboard'
        );
      } else if (tenantSubdomain) {
        // User doesn't belong to this tenant, redirect to their own tenant
        const authParams = new URLSearchParams({
          access_token: result.accessToken || '',
          refresh_token: result.refreshToken || '',
          user_data: JSON.stringify(result.user),
          auth_timestamp: Date.now().toString(),
          auth_method: 'email',
        });
        redirectTo = `http://${tenantSubdomain}.localhost:3000/auth/callback?${authParams.toString()}`;
        logger.info(
          'Email Login - User belongs to different tenant, redirecting:',
          redirectTo
        );
      } else {
        redirectTo = '/setup/organization';
        logger.info('Email Login - No tenant found, redirecting to setup');
      }
    }

    // Return tokens in JSON response for localStorage authentication
    return NextResponse.json({
      success: true,
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      message: 'Login successful',
      redirectTo,
      tenantSubdomain,
    });
  } catch (error: unknown) {
    logger.error('Login API error:', error as Error);

    // Log login error
    try {
      const context = createAuditContextFromRequest(request, {
        id: 'anonymous',
        name: 'Unknown',
      });
      await audit.logError(context, 'api.error', error, {
        endpoint: '/api/auth/login',
        method: 'POST',
      });
    } catch (auditError) {
      logger.error('Audit logging error:', auditError);
    }

    return NextResponse.json(
      { success: false, error: 'Login failed' },
      { status: 500 }
    );
  }
}
