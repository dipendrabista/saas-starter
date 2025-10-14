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
            redirectTo: `/auth/verify-email?email=${encodeURIComponent(result.email)}`,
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

    // Log successful login
    const context = createAuditContextFromRequest(request, result.user);
    await audit.logAuth(context, 'user.login', {
      method: 'email',
      success: true,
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
      console.error('Audit logging error:', auditError);
    }

    return NextResponse.json(
      { success: false, error: 'Login failed' },
      { status: 500 }
    );
  }
}
