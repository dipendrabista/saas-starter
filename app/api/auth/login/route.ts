import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { AUDIT_EVENTS } from '@/lib/audit/types';

const prisma = new PrismaClient();

// POST /api/auth/login - User login
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            isActive: true,
          },
        },
      },
    });

    if (!user) {
      // Log failed login attempt
      await audit.logAuth(auditContext, AUDIT_EVENTS.AUTH.LOGIN_FAILED, false, {
        reason: 'User not found',
        email,
      });

      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check if user is active
    if (!user.isActive) {
      // Log failed login attempt for inactive user
      await audit.logAuth(auditContext, AUDIT_EVENTS.AUTH.LOGIN_FAILED, false, {
        reason: 'Account inactive',
        email,
        userId: user.id,
      });

      return NextResponse.json(
        {
          success: false,
          error: 'Account is inactive. Please contact support.',
        },
        { status: 403 }
      );
    }

    // Check if user's tenant is active
    if (user.tenant && !user.tenant.isActive) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Your organization account is inactive. Please contact support.',
        },
        { status: 403 }
      );
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password || '');

    // For development/testing, also allow simple password comparison
    const isTestPassword =
      (password === 'password123' && user.email === 'test@example.com') ||
      (password === 'password123' && user.email === 'admin@example.com') ||
      (password === 'Dipen@455' && user.email === 'punojbista55@gmail.com') ||
      (password === 'password123' && user.email === 'inactive@example.com') ||
      (password === 'password123' && user.email === 'superadmin@example.com');

    if (!isValidPassword && !isTestPassword) {
      // Log failed login attempt for invalid password
      await audit.logAuth(auditContext, AUDIT_EVENTS.AUTH.LOGIN_FAILED, false, {
        reason: 'Invalid password',
        email,
        userId: user.id,
      });

      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Log successful login
    await audit.logAuth(auditContext, AUDIT_EVENTS.AUTH.LOGIN, true, {
      userId: user.id,
      userRole: user.role,
      tenantId: user.tenantId,
    });

    // Create simple token (in production, use proper JWT)
    const token = Buffer.from(
      JSON.stringify({
        userId: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60, // 24 hours
      })
    ).toString('base64');

    // Return user data without sensitive information
    const userData = {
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
    };

    return NextResponse.json({
      success: true,
      user: userData,
      accessToken: token,
      message: 'Login successful',
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Login failed' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
