/**
 * Register API Route
 *
 * Handles user registration
 *
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: User registration
 *     description: Register a new user account with email verification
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
 *               - name
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User email address
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 description: User password (minimum 8 characters)
 *                 example: password123
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 description: User full name
 *                 example: John Doe
 *               role:
 *                 type: string
 *                 enum: [SUPER_ADMIN, TENANT_ADMIN, USER]
 *                 description: User role (optional, defaults to TENANT_ADMIN for new users)
 *                 example: TENANT_ADMIN
 *     responses:
 *       200:
 *         description: Registration successful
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
 *                 setupCompleted:
 *                   type: boolean
 *                   description: Whether user setup is completed
 *                   example: false
 *                 redirectTo:
 *                   type: string
 *                   description: Redirect URL after registration
 *                   example: /auth/verify-email?email=user@example.com
 *                 tenantSubdomain:
 *                   type: string
 *                   description: Tenant subdomain for the user
 *                   example: user
 *                 message:
 *                   type: string
 *                   example: Registration successful
 *       400:
 *         description: Validation error or user already exists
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
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { AUDIT_EVENTS } from '@/lib/audit/types';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// Validation schema
const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.string().optional(),
});

// POST /api/auth/register - User registration
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Create audit context (user not authenticated yet)
    const auditContext = createAuditContextFromHeaders(request);

    // Validate input
    const validationResult = registerSchema.safeParse(body);
    if (!validationResult.success) {
      // Log validation failure
      await audit.logAuth(auditContext, 'user.registration.validation_failed', {
        email: body.email,
        error: validationResult.error.errors[0]?.message,
        success: false,
      });

      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          details: validationResult.error.errors,
        },
        { status: 400 }
      );
    }

    const { email, password, name, role } = validationResult.data;

    // Attempt registration
    const result = await authService.register({
      email,
      password,
      name,
      role,
    });

    if (!result.success) {
      // Log registration failure
      await audit.logAuth(auditContext, 'user.registration.failed', {
        email,
        reason: result.error,
        success: false,
      });

      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    // Get tenant subdomain for redirection
    const userTenant = result.user.tenantId
      ? await prisma.tenant.findUnique({
          where: { id: result.user.tenantId },
          select: { subdomain: true, name: true },
        })
      : null;

    // Create audit context with new user data
    const newUserContext = createAuditContextFromHeaders(request, result.user);

    // Log successful registration
    await audit.logAuth(newUserContext, AUDIT_EVENTS.USER.REGISTERED, {
      userId: result.user.id,
      userEmail: result.user.email,
      userName: result.user.name,
      userRole: result.user.role,
      tenantId: result.user.tenantId,
      tenantName: userTenant?.name,
      tenantSubdomain: userTenant?.subdomain,
      success: true,
    });

    // Handle redirect based on domain and user role
    const redirectParam = body.redirect;
    let redirectUrl;

    if (redirectParam) {
      redirectUrl = redirectParam;
    } else {
      // New users need to verify email first
      redirectUrl = `/auth/verify-email?email=${encodeURIComponent(result.user.email)}&subdomain=${userTenant?.subdomain}&name=${encodeURIComponent(result.user.name)}&role=${result.user.role}`;
    }

    // Return tokens in JSON response
    return NextResponse.json({
      success: true,
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      setupCompleted: false,
      redirectTo: redirectUrl,
      tenantSubdomain: userTenant?.subdomain,
      message: 'Registration successful',
    });
  } catch (error: unknown) {
    logger.error('Register API error:', error as Error);

    // Log error
    try {
      const auditContext = createAuditContextFromHeaders(request);
      await audit.logError(auditContext, 'user.registration.error', error, {
        email: (error as any).email,
      });
    } catch (auditError) {
      logger.error('Failed to log audit error:', auditError);
    }

    return NextResponse.json(
      { success: false, error: 'Registration failed' },
      { status: 500 }
    );
  }
}
