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
 *                 enum: [SUPER_ADMIN, ADMIN, USER]
 *                 description: User role (optional, defaults to ADMIN for new users)
 *                 example: ADMIN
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

    // Validate input
    const validationResult = registerSchema.safeParse(body);
    if (!validationResult.success) {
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
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    // Set HTTP-only cookies for tokens
    const response = NextResponse.json({
      success: true,
      user: result.user,
      message: result.message,
    });

    // Get tenant subdomain for redirection (like Google OAuth)
    const userTenant = result.user.tenantId
      ? await prisma.tenant.findUnique({
          where: { id: result.user.tenantId },
          select: { subdomain: true },
        })
      : null;

    // Handle redirect based on domain and user role (like Google OAuth)
    const redirectParam = body.redirect;
    let redirectUrl;

    if (redirectParam) {
      // Use the redirect parameter if provided
      redirectUrl = redirectParam;
    } else {
      // New users need to verify email first, then go to subdomain redirect
      redirectUrl = `/auth/verify-email?email=${encodeURIComponent(result.user.email)}&subdomain=${userTenant?.subdomain}&name=${encodeURIComponent(result.user.name)}&role=${result.user.role}`;
    }

    // Return tokens in JSON response for localStorage authentication
    return NextResponse.json({
      success: true,
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      setupCompleted: false, // New users need to complete setup
      redirectTo: redirectUrl,
      tenantSubdomain: userTenant?.subdomain,
      message: 'Registration successful',
    });
  } catch (error: any) {
    console.error('Register API error:', error);
    return NextResponse.json(
      { success: false, error: 'Registration failed' },
      { status: 500 }
    );
  }
}
