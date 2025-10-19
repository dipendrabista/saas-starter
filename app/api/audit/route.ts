/**
 * Audit API Routes
 * 
 * Provides endpoints for managing and querying audit logs
 */

import { NextRequest, NextResponse } from 'next/server';
import { audit } from '@/lib/audit/service';
import { createAuditContextFromHeaders } from '@/lib/audit/middleware';
import { AUDIT_EVENTS } from '@/lib/audit/types';
import { logger } from '@/lib/logger';

/**
 * GET /api/audit - Get audit events
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const resource = searchParams.get('resource');
    const resourceId = searchParams.get('resourceId');
    const tenantId = searchParams.get('tenantId');
    const action = searchParams.get('action');
    const actorId = searchParams.get('actorId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Create audit context
    const context = createAuditContextFromHeaders(request);

    // Build query
    const query: unknown = {
      limit,
      offset,
    };

    if (resource) query.resource = resource;
    if (resourceId) query.resourceId = resourceId;
    if (tenantId) query.tenantId = tenantId;
    if (action) query.action = action;
    if (actorId) query.actorId = actorId;
    if (startDate) query.startDate = new Date(startDate);
    if (endDate) query.endDate = new Date(endDate);

    // Get audit events
    const events = await audit.search(query);

    // Log the audit query
    await audit.logEvent(context, {
      action: 'audit.queried',
      resource: 'audit',
      metadata: {
        query,
        resultCount: events.length,
      },
    });

    return NextResponse.json({
      success: true,
      data: events,
      pagination: {
        limit,
        offset,
        total: events.length,
      },
    });
  } catch (error) {
    logger.error('❌ Error fetching audit events:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch audit events' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/audit - Create audit event
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, resource, resourceId, target, metadata } = body;

    if (!action || !resource) {
      return NextResponse.json(
        { success: false, error: 'Action and resource are required' },
        { status: 400 }
      );
    }

    // Create audit context
    const context = createAuditContextFromHeaders(request);

    // Log the audit event
    await audit.logEvent(context, {
      action,
      resource,
      resourceId,
      target,
      metadata,
    });

    return NextResponse.json({
      success: true,
      message: 'Audit event logged successfully',
    });
  } catch (error) {
    logger.error('❌ Error creating audit event:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Failed to create audit event' },
      { status: 500 }
    );
  }
}
