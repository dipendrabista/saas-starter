/**
 * Single Role Template API
 * GET /api/rbac/templates/[templateId] - Get single template
 * PUT /api/rbac/templates/[templateId] - Update template
 * DELETE /api/rbac/templates/[templateId] - Delete template
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jwtService } from '@/lib/auth/jwt.service';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

// GET - Get single template
export async function GET(
  request: NextRequest,
  { params }: { params: { templateId: string } }
) {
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
    const { templateId } = params;

    const template = await prisma.roleTemplate.findUnique({
      where: { id: templateId },
    });

    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...template,
        permissions: JSON.parse(template.permissions),
      },
    });
  } catch (error: unknown) {
    logger.error('Error fetching template:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch template' },
      { status: 500 }
    );
  }
}

// PUT - Update template
export async function PUT(
  request: NextRequest,
  { params }: { params: { templateId: string } }
) {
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

    const { templateId } = params;
    const body = await request.json();
    const { name, description, category, permissions, isPublic } = body;

    // Get existing template
    const existingTemplate = await prisma.roleTemplate.findUnique({
      where: { id: templateId },
    });

    if (!existingTemplate) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    // Check ownership (only super admin can edit public templates)
    if (existingTemplate.isPublic && payload.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Only Super Admin can edit public templates' },
        { status: 403 }
      );
    }

    // Check tenant ownership for private templates
    if (
      !existingTemplate.isPublic &&
      existingTemplate.tenantId !== payload.tenantId &&
      payload.role !== 'super_admin'
    ) {
      return NextResponse.json(
        { error: 'Cannot edit templates from other tenants' },
        { status: 403 }
      );
    }

    // Update template
    const updatedTemplate = await prisma.roleTemplate.update({
      where: { id: templateId },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(category && { category }),
        ...(permissions && { permissions: JSON.stringify(permissions) }),
        ...(isPublic !== undefined && { isPublic }),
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
      'RoleTemplate',
      updatedTemplate.id,
      {
        action: 'UPDATE',
        name: updatedTemplate.name,
        category: updatedTemplate.category,
        changes: { name, description, category, permissions, isPublic },
      }
    );

    return NextResponse.json({
      success: true,
      data: {
        ...updatedTemplate,
        permissions: JSON.parse(updatedTemplate.permissions),
      },
    });
  } catch (error: unknown) {
    logger.error('Error updating template:', error as Error);
    return NextResponse.json(
      { error: 'Failed to update template' },
      { status: 500 }
    );
  }
}

// DELETE - Delete template
export async function DELETE(
  request: NextRequest,
  { params }: { params: { templateId: string } }
) {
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

    const { templateId } = params;

    // Get existing template
    const existingTemplate = await prisma.roleTemplate.findUnique({
      where: { id: templateId },
    });

    if (!existingTemplate) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    // Check ownership (only super admin can delete public templates)
    if (existingTemplate.isPublic && payload.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Only Super Admin can delete public templates' },
        { status: 403 }
      );
    }

    // Check tenant ownership for private templates
    if (
      !existingTemplate.isPublic &&
      existingTemplate.tenantId !== payload.tenantId &&
      payload.role !== 'super_admin'
    ) {
      return NextResponse.json(
        { error: 'Cannot delete templates from other tenants' },
        { status: 403 }
      );
    }

    // Soft delete (set isActive to false)
    await prisma.roleTemplate.update({
      where: { id: templateId },
      data: { isActive: false },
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
      'RoleTemplate',
      existingTemplate.id,
      {
        action: 'DELETE',
        name: existingTemplate.name,
        category: existingTemplate.category,
      }
    );

    return NextResponse.json({
      success: true,
      message: 'Template deleted successfully',
    });
  } catch (error: unknown) {
    logger.error('Error deleting template:', error as Error);
    return NextResponse.json(
      { error: 'Failed to delete template' },
      { status: 500 }
    );
  }
}
