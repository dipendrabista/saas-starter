import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import {
  validateTenantContext,
  createTenantQuery,
  createTenantResponse,
} from '@/lib/api/tenant-helpers';
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { AUDIT_EVENTS } from '@/lib/audit/types';

const prisma = new PrismaClient();

// GET /api/admin/users - Get all users
export async function GET(request: NextRequest) {
  try {
    // Validate tenant context and user permissions
    const context = validateTenantContext(request);
    if (context instanceof NextResponse) {
      return context;
    }

    // Check if user has admin permissions
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Extract user info from headers (set by middleware)
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');

    // Super admin can access all tenants, admin can only access their tenant
    if (userRole !== 'SUPER_ADMIN' && userRole !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const role = searchParams.get('role') || '';
    const status = searchParams.get('status') || '';

    const skip = (page - 1) * limit;

    // Build where clause with tenant isolation
    // Super admin can access all tenants, admin can only access their tenant
    const where: any =
      userRole === 'SUPER_ADMIN' ? {} : createTenantQuery(context.tenantId);

    // Apply filters
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (role) {
      where.role = role;
    }

    if (status) {
      where.isActive = status === 'active';
    }

    // Get users from database with tenant isolation
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    // Calculate stats for current tenant only
    const [totalUsers, activeUsers, adminUsers, regularUsers] =
      await Promise.all([
        prisma.user.count({
          where:
            userRole === 'SUPER_ADMIN'
              ? {}
              : createTenantQuery(context.tenantId),
        }),
        prisma.user.count({
          where: {
            ...(userRole === 'SUPER_ADMIN'
              ? {}
              : createTenantQuery(context.tenantId)),
            isActive: true,
          },
        }),
        prisma.user.count({
          where: {
            ...(userRole === 'SUPER_ADMIN'
              ? {}
              : createTenantQuery(context.tenantId)),
            role: { contains: 'ADMIN' },
          },
        }),
        prisma.user.count({
          where: {
            ...(userRole === 'SUPER_ADMIN'
              ? {}
              : createTenantQuery(context.tenantId)),
            role: 'USER',
          },
        }),
      ]);

    const stats = {
      total: totalUsers,
      active: activeUsers,
      admins: adminUsers,
      regularUsers: regularUsers,
    };

    return createTenantResponse(
      {
        success: true,
        data: {
          users,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
          stats,
        },
      },
      context
    );
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch users' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST /api/admin/users - Create new user
export async function POST(request: NextRequest) {
  try {
    // Validate tenant context and user permissions
    const context = validateTenantContext(request);
    if (context instanceof NextResponse) {
      return context;
    }

    // Check if user has admin permissions
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Extract user info from headers (set by middleware)
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');

    // Super admin can access all tenants, admin can only access their tenant
    if (userRole !== 'SUPER_ADMIN' && userRole !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    const body = await request.json();
    const { name, email, role, password } = body;

    // Validation
    if (!name || !email || !role || !password) {
      return createTenantResponse(
        { success: false, error: 'Missing required fields' },
        context,
        400
      );
    }

    // Check if user already exists within the same tenant
    const existingUser = await prisma.user.findFirst({
      where: {
        email,
        // tenantId removed for demo purposes
      },
    });

    if (existingUser) {
      return createTenantResponse(
        {
          success: false,
          error: 'User with this email already exists in this tenant',
        },
        context,
        400
      );
    }

    // Create new user with tenant context
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        role,
        password, // In production, hash this password
        isActive: true,
        // tenantId removed for demo purposes
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Log user creation
    await audit.logUser(
      auditContext,
      AUDIT_EVENTS.USER.CREATED,
      newUser.id,
      newUser.name || newUser.email,
      {
        email: newUser.email,
        role: newUser.role,
        // tenantId removed for demo purposes
      }
    );

    return createTenantResponse(
      {
        success: true,
        data: newUser,
        message: 'User created successfully',
      },
      context
    );
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create user' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT /api/admin/users - Update user
export async function PUT(request: NextRequest) {
  try {
    // Validate tenant context and user permissions
    const context = validateTenantContext(request);
    if (context instanceof NextResponse) {
      return context;
    }

    // Check if user has admin permissions
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Extract user info from headers (set by middleware)
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');

    // Super admin can access all tenants, admin can only access their tenant
    if (userRole !== 'SUPER_ADMIN' && userRole !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id, name, email, role, isActive } = body;

    if (!id) {
      return createTenantResponse(
        { success: false, error: 'User ID is required' },
        context,
        400
      );
    }

    // Find user within the same tenant only
    const existingUser = await prisma.user.findFirst({
      where: {
        id,
        // tenantId removed for demo purposes
      },
    });

    if (!existingUser) {
      return createTenantResponse(
        { success: false, error: 'User not found in this tenant' },
        context,
        404
      );
    }

    // Check if email is already taken by another user in the same tenant
    if (email && email !== existingUser.email) {
      const emailTaken = await prisma.user.findFirst({
        where: {
          email,
          // tenantId removed for demo purposes
          id: { not: id },
        },
      });

      if (emailTaken) {
        return createTenantResponse(
          {
            success: false,
            error: 'Email already taken by another user in this tenant',
          },
          context,
          400
        );
      }
    }

    // Track changes for audit
    const changes: string[] = [];
    if (name && name !== existingUser.name) changes.push('name');
    if (email && email !== existingUser.email) changes.push('email');
    if (role && role !== existingUser.role) changes.push('role');
    if (isActive !== undefined && isActive !== existingUser.isActive)
      changes.push('isActive');

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(email && { email }),
        ...(role && { role }),
        ...(isActive !== undefined && { isActive }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Create audit context and log user update
    const auditContext = createAuditContextFromHeaders(request);
    await audit.logUser(
      auditContext,
      AUDIT_EVENTS.USER.UPDATED,
      updatedUser.id,
      updatedUser.name || updatedUser.email,
      {
        email: updatedUser.email,
        role: updatedUser.role,
        isActive: updatedUser.isActive,
        changes,
        oldValues: {
          name: existingUser.name,
          email: existingUser.email,
          role: existingUser.role,
          isActive: existingUser.isActive,
        },
      }
    );

    return createTenantResponse(
      {
        success: true,
        data: updatedUser,
        message: 'User updated successfully',
      },
      context
    );
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update user' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE /api/admin/users - Delete user
export async function DELETE(request: NextRequest) {
  try {
    // Validate tenant context and user permissions
    const context = validateTenantContext(request);
    if (context instanceof NextResponse) {
      return context;
    }

    // Check if user has admin permissions
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Extract user info from headers (set by middleware)
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');

    // Super admin can access all tenants, admin can only access their tenant
    if (userRole !== 'SUPER_ADMIN' && userRole !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return createTenantResponse(
        { success: false, error: 'User ID is required' },
        context,
        400
      );
    }

    // Find user within the same tenant only
    const existingUser = await prisma.user.findFirst({
      where: {
        id,
        // tenantId removed for demo purposes
      },
    });

    if (!existingUser) {
      return createTenantResponse(
        { success: false, error: 'User not found in this tenant' },
        context,
        404
      );
    }

    // Prevent deleting admin users
    if (existingUser.role === 'ADMIN') {
      return createTenantResponse(
        { success: false, error: 'Cannot delete admin users' },
        context,
        400
      );
    }

    // Delete user
    await prisma.user.delete({
      where: { id },
    });

    // Create audit context and log user deletion
    const auditContext = createAuditContextFromHeaders(request);
    await audit.logUser(
      auditContext,
      AUDIT_EVENTS.USER.DELETED,
      existingUser.id,
      existingUser.name || existingUser.email,
      {
        email: existingUser.email,
        role: existingUser.role,
        deletedBy: userId,
        severity: 'HIGH',
      }
    );

    return createTenantResponse(
      {
        success: true,
        message: 'User deleted successfully',
      },
      context
    );
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete user' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
