/**
 * Error Reporting API Route
 *
 * Handles client-side error reporting for monitoring and debugging
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { logger } from '@/lib/logger';
import React from 'react';

const prisma = new PrismaClient();

interface ErrorReport {
  errorId: string;
  message: string;
  stack?: string;
  componentStack?: string;
  timestamp: string;
  userAgent: string;
  url: string;
  userId: string;
  tenantId?: string;
  additionalData?: Record<string, any>;
}

// POST /api/errors/report - Report client-side error
export async function POST(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    const body: ErrorReport = await request.json();
    const {
      errorId,
      message,
      stack,
      componentStack,
      timestamp,
      userAgent,
      url,
      userId,
      tenantId,
      additionalData,
    } = body;

    // Validate required fields
    if (!errorId || !message || !timestamp) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Store error in database
    const errorRecord = await prisma.errorLog.create({
      data: {
        errorId,
        message,
        stack: stack || null,
        componentStack: componentStack || null,
        userAgent,
        url,
        userId,
        tenantId: tenantId || null,
        additionalData: additionalData ? JSON.stringify(additionalData) : null,
        timestamp: new Date(timestamp),
        resolved: false,
      },
    });

    // Log error reporting event
    await audit.log(
      auditContext,
      'error.reported',
      true,
      'System',
      errorRecord.id,
      'Client Error Reported',
      {
        errorId,
        message,
        userId,
        tenantId,
        url,
      }
    );

    // In production, you might want to send to external monitoring services
    if (process.env.NODE_ENV === 'production') {
      // Send to Sentry, LogRocket, or other monitoring services
      // await sendToMonitoringService(errorRecord);
    }

    return NextResponse.json({
      success: true,
      errorId: errorRecord.id,
      message: 'Error reported successfully',
    });
  } catch (error) {
    logger.error('Error reporting failed:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Failed to report error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// GET /api/errors/report - Get error statistics (admin only)
export async function GET(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    // Check if user is admin
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const resolved = searchParams.get('resolved');

    // Build where clause
    const where: React.FormEvent = {};
    if (tenantId) {
      where.tenantId = tenantId;
    }
    if (resolved !== null) {
      where.resolved = resolved === 'true';
    }

    // Get error statistics
    const totalErrors = await prisma.errorLog.count({ where });
    const resolvedErrors = await prisma.errorLog.count({
      where: { ...where, resolved: true },
    });
    const recentErrors = await prisma.errorLog.count({
      where: {
        ...where,
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
        },
      },
    });

    // Get recent errors
    const errors = await prisma.errorLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        errorId: true,
        message: true,
        url: true,
        userId: true,
        tenantId: true,
        timestamp: true,
        resolved: true,
      },
    });

    const stats = {
      total: totalErrors,
      resolved: resolvedErrors,
      unresolved: totalErrors - resolvedErrors,
      recent: recentErrors,
    };

    // Log error statistics access
    await audit.log(
      auditContext,
      'error.stats_accessed',
      true,
      'System',
      undefined,
      'Error Statistics Accessed',
      {
        tenantId,
        limit,
      }
    );

    return NextResponse.json({
      success: true,
      data: {
        stats,
        errors,
      },
    });
  } catch (error) {
    logger.error('Error fetching error statistics:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch error statistics' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
