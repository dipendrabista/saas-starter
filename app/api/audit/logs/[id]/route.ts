/**
 * Audit Log Detail API Route
 *
 * 🔒 SECURITY: READ-ONLY ACCESS ONLY
 * This endpoint ONLY allows GET requests.
 * PUT, PATCH, DELETE are explicitly blocked for non-repudiation.
 */

import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jwtService } from '@/lib/auth/jwt.service';
import { userHasPermission } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';
import React from 'react';

export const dynamic = 'force-dynamic';

/**
 * GET /api/audit/logs/[id]
 * Fetch a single audit log by ID (Read-Only)
 */
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Extract token from Authorization header
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication token required' },
        { status: 401 }
      );
    }

    // Verify token and get user
    const user = await jwtService.getUserFromToken(token);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // ✅ Database-driven: Check if user has permission to view audit logs
    const hasPermission = await userHasPermission(
      user.id,
      'audit:view_details'
    );
    if (!hasPermission) {
      return NextResponse.json(
        { error: 'You do not have permission to view audit log details' },
        { status: 403 }
      );
    }

    const { id } = params;

    // Fetch audit log with tenant isolation
    const where: React.FormEvent = { id };

    // ✅ Database-driven: Non-Super Admins can only see their tenant's logs
    const isSuperAdmin = await userHasPermission(user.id, 'admin:super_access');
    if (!isSuperAdmin && user.tenantId) {
      where.tenantId = user.tenantId;
    }

    const auditLog = await prisma.auditLog.findFirst({
      where,
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    if (!auditLog) {
      return NextResponse.json(
        { error: 'Audit log not found or access denied' },
        { status: 404 }
      );
    }

    // Parse metadata if it's a JSON string
    let metadata = null;
    if (auditLog.metadata) {
      try {
        metadata = JSON.parse(auditLog.metadata);
      } catch {
        metadata = auditLog.metadata;
      }
    }

    return NextResponse.json({
      ...auditLog,
      metadata,
      actorName: auditLog.actor?.name || auditLog.actorName,
      actorEmail: auditLog.actor?.email || auditLog.actorEmail,
      actorRole: auditLog.actor?.role || auditLog.actorRole,
      tenantName: auditLog.tenant?.name,
    });
  } catch (error: unknown) {
    logger.error('Error fetching audit log:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch audit log', details: error.message },
      { status: 500 }
    );
  }
}

/**
 * 🔒 SECURITY: MODIFICATION BLOCKED
 *
 * PUT, PATCH, DELETE requests are explicitly rejected
 * to maintain audit log integrity and non-repudiation.
 */

export async function PUT() {
  return NextResponse.json(
    {
      error: 'Modification of audit logs is not allowed',
      reason: 'Audit logs are immutable for compliance and non-repudiation',
    },
    { status: 403 }
  );
}

export async function PATCH() {
  return NextResponse.json(
    {
      error: 'Modification of audit logs is not allowed',
      reason: 'Audit logs are immutable for compliance and non-repudiation',
    },
    { status: 403 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    {
      error: 'Deletion of audit logs is not allowed',
      reason: 'Audit logs are immutable for compliance and non-repudiation',
    },
    { status: 403 }
  );
}
