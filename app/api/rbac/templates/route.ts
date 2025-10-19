/**
 * Role Templates API
 * GET /api/rbac/templates - Get all role templates
 * POST /api/rbac/templates - Create a new role template
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jwtService } from '@/lib/auth/jwt.service';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { logger } from '@/lib/logger';
import React from 'react';

export const dynamic = 'force-dynamic';

// GET /api/rbac/templates - Get all role templates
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
    const payload = jwtService.verifyToken(token);
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const tenantId = searchParams.get('tenantId') || payload.tenantId;

    // Build query
    const where: React.FormEvent = {
      isActive: true,
      OR: [
        { isPublic: true }, // Public templates available to all
        { tenantId: tenantId }, // Tenant-specific templates
      ],
    };

    if (category) {
      where.category = category;
    }

    const templates = await prisma.roleTemplate.findMany({
      where,
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });

    // Parse permissions JSON
    const templatesWithParsedPermissions = templates.map((template) => ({
      ...template,
      permissions: JSON.parse(template.permissions),
    }));

    return NextResponse.json({
      success: true,
      data: templatesWithParsedPermissions,
    });
  } catch (error: unknown) {
    logger.error('Error fetching role templates:', error as Error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch role templates',
      },
      { status: 500 }
    );
  }
}

// POST /api/rbac/templates - Create a new role template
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
    const { name, description, category, permissions, isPublic } = body;

    if (!name || !category || !permissions || !Array.isArray(permissions)) {
      return NextResponse.json(
        { error: 'Missing required fields: name, category, permissions' },
        { status: 400 }
      );
    }

    // Create template
    const template = await prisma.roleTemplate.create({
      data: {
        name,
        description,
        category,
        permissions: JSON.stringify(permissions),
        isPublic: isPublic ?? false,
        tenantId: isPublic ? null : payload.tenantId,
        createdBy: payload.userId,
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

    await audit.logDataModification(auditContext, 'RoleTemplate', template.id, {
      action: 'CREATE',
      name: template.name,
      category: template.category,
    });

    return NextResponse.json({
      success: true,
      data: {
        ...template,
        permissions: JSON.parse(template.permissions),
      },
    });
  } catch (error: unknown) {
    logger.error('Error creating role template:', error as Error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to create role template',
      },
      { status: 500 }
    );
  }
}
