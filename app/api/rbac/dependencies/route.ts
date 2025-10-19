/**
 * Permission Dependencies API
 * GET /api/rbac/dependencies - Get all permission dependencies
 * POST /api/rbac/dependencies - Create a new permission dependency
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jwtService } from '@/lib/auth/jwt.service';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { logger } from '@/lib/logger';
import React from 'react';

export const dynamic = 'force-dynamic';

// GET /api/rbac/dependencies - Get all permission dependencies
export async function GET(request: NextRequest) {
  try {
    // Extract token from Authorization header or cookies
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7)
      : request.cookies.get('access_token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify token
    jwtService.verifyToken(token);

    const { searchParams } = new URL(request.url);
    const permissionId = searchParams.get('permissionId');

    const where: React.FormEvent = {};
    if (permissionId) {
      where.permissionId = permissionId;
    }

    const dependencies = await prisma.permissionDependency.findMany({
      where,
      orderBy: {
        permissionId: 'asc',
      },
    });

    // Group by permissionId for easier access
    const grouped = dependencies.reduce((acc: unknown, dep) => {
      if (!acc[dep.permissionId]) {
        acc[dep.permissionId] = [];
      }
      acc[dep.permissionId].push({
        dependsOnId: dep.dependsOnId,
        isRequired: dep.isRequired,
        description: dep.description,
      });
      return acc;
    }, {});

    return NextResponse.json({
      success: true,
      data: {
        dependencies,
        grouped,
      },
    });
  } catch (error: unknown) {
    logger.error('Error fetching permission dependencies:', error as Error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch permission dependencies',
      },
      { status: 500 }
    );
  }
}

// POST /api/rbac/dependencies - Create a new permission dependency
export async function POST(request: NextRequest) {
  try {
    // Extract token
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7)
      : request.cookies.get('access_token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify token
    const payload = jwtService.verifyToken(token);

    // Check if user is TENANT_ADMIN or SUPER_ADMIN
    if (payload.role !== 'tenant_admin' && payload.role !== 'super_admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { permissionId, dependsOnId, isRequired, description } = body;

    if (!permissionId || !dependsOnId) {
      return NextResponse.json(
        { error: 'Missing required fields: permissionId, dependsOnId' },
        { status: 400 }
      );
    }

    // Create dependency
    const dependency = await prisma.permissionDependency.create({
      data: {
        permissionId,
        dependsOnId,
        isRequired: isRequired ?? true,
        description,
      },
    });

    // Audit log
    const auditContext = createAuditContextFromHeaders(request.headers, {
      userId: payload.userId,
      userEmail: payload.email,
      userName: payload.name || payload.email,
      userRole: payload.role,
      tenantId: payload.tenantId,
    });

    await audit.logDataModification(
      auditContext,
      'PermissionDependency',
      dependency.id,
      {
        action: 'CREATE',
        permissionId: dependency.permissionId,
        dependsOnId: dependency.dependsOnId,
      }
    );

    return NextResponse.json({
      success: true,
      data: dependency,
    });
  } catch (error: unknown) {
    logger.error('Error creating permission dependency:', error as Error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to create permission dependency',
      },
      { status: 500 }
    );
  }
}
