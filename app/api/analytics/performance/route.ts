/**
 * Performance Analytics API Route
 *
 * Handles performance metrics collection and analysis
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { logger } from '@/lib/logger';
import React from 'react';

const prisma = new PrismaClient();

interface PerformanceData {
  pageLoadTime: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  firstInputDelay: number;
  cumulativeLayoutShift: number;
  timeToInteractive: number;
  memoryUsage?: number;
  connectionType?: string;
  userId?: string;
  tenantId?: string;
  url: string;
  userAgent: string;
  timestamp: string;
}

// POST /api/analytics/performance - Report performance metrics
export async function POST(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    const body: PerformanceData = await request.json();
    const {
      pageLoadTime,
      firstContentfulPaint,
      largestContentfulPaint,
      firstInputDelay,
      cumulativeLayoutShift,
      timeToInteractive,
      memoryUsage,
      connectionType,
      userId,
      tenantId,
      url,
      userAgent,
      timestamp,
    } = body;

    // Validate required fields
    if (!url || !userAgent || !timestamp) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Store performance data in database
    const performanceRecord = await prisma.performanceLog.create({
      data: {
        pageLoadTime,
        firstContentfulPaint,
        largestContentfulPaint,
        firstInputDelay,
        cumulativeLayoutShift,
        timeToInteractive,
        memoryUsage: memoryUsage || null,
        connectionType: connectionType || null,
        userId: userId || null,
        tenantId: tenantId || null,
        url,
        userAgent,
        timestamp: new Date(timestamp),
      },
    });

    // Log performance data collection
    await audit.log(
      auditContext,
      'analytics.performance_collected',
      true,
      'Analytics',
      performanceRecord.id,
      'Performance Metrics Collected',
      {
        pageLoadTime,
        firstContentfulPaint,
        largestContentfulPaint,
        url,
        userId,
        tenantId,
      }
    );

    return NextResponse.json({
      success: true,
      id: performanceRecord.id,
      message: 'Performance data recorded successfully',
    });
  } catch (error) {
    logger.error('Error recording performance data:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Failed to record performance data' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// GET /api/analytics/performance - Get performance analytics
export async function GET(request: NextRequest) {
  try {
    // Check for authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const period = searchParams.get('period') || '7d';
    const metric = searchParams.get('metric') || 'all';

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();

    switch (period) {
      case '1d':
        startDate.setDate(endDate.getDate() - 1);
        break;
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
    }

    // Build where clause
    const where: React.FormEvent = {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    };

    if (tenantId) {
      where.tenantId = tenantId;
    }

    // Get performance data
    const performanceData = await prisma.performanceLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 1000, // Limit to prevent large responses
    });

    // Calculate statistics
    const stats = {
      totalRecords: performanceData.length,
      averagePageLoadTime: calculateAverage(performanceData, 'pageLoadTime'),
      averageFirstContentfulPaint: calculateAverage(
        performanceData,
        'firstContentfulPaint'
      ),
      averageLargestContentfulPaint: calculateAverage(
        performanceData,
        'largestContentfulPaint'
      ),
      averageFirstInputDelay: calculateAverage(
        performanceData,
        'firstInputDelay'
      ),
      averageCumulativeLayoutShift: calculateAverage(
        performanceData,
        'cumulativeLayoutShift'
      ),
      averageTimeToInteractive: calculateAverage(
        performanceData,
        'timeToInteractive'
      ),
      averageMemoryUsage: calculateAverage(performanceData, 'memoryUsage'),
      p95PageLoadTime: calculatePercentile(performanceData, 'pageLoadTime', 95),
      p95FirstContentfulPaint: calculatePercentile(
        performanceData,
        'firstContentfulPaint',
        95
      ),
      p95LargestContentfulPaint: calculatePercentile(
        performanceData,
        'largestContentfulPaint',
        95
      ),
    };

    // Calculate Core Web Vitals scores
    const coreWebVitals = {
      fcp: {
        good: performanceData.filter((p) => p.firstContentfulPaint <= 1800)
          .length,
        needsImprovement: performanceData.filter(
          (p) => p.firstContentfulPaint > 1800 && p.firstContentfulPaint <= 3000
        ).length,
        poor: performanceData.filter((p) => p.firstContentfulPaint > 3000)
          .length,
      },
      lcp: {
        good: performanceData.filter((p) => p.largestContentfulPaint <= 2500)
          .length,
        needsImprovement: performanceData.filter(
          (p) =>
            p.largestContentfulPaint > 2500 && p.largestContentfulPaint <= 4000
        ).length,
        poor: performanceData.filter((p) => p.largestContentfulPaint > 4000)
          .length,
      },
      fid: {
        good: performanceData.filter((p) => p.firstInputDelay <= 100).length,
        needsImprovement: performanceData.filter(
          (p) => p.firstInputDelay > 100 && p.firstInputDelay <= 300
        ).length,
        poor: performanceData.filter((p) => p.firstInputDelay > 300).length,
      },
      cls: {
        good: performanceData.filter((p) => p.cumulativeLayoutShift <= 0.1)
          .length,
        needsImprovement: performanceData.filter(
          (p) =>
            p.cumulativeLayoutShift > 0.1 && p.cumulativeLayoutShift <= 0.25
        ).length,
        poor: performanceData.filter((p) => p.cumulativeLayoutShift > 0.25)
          .length,
      },
    };

    // Log analytics access
    await audit.log(
      auditContext,
      'analytics.performance_accessed',
      true,
      'Analytics',
      undefined,
      'Performance Analytics Accessed',
      {
        period,
        metric,
        tenantId,
        recordCount: performanceData.length,
      }
    );

    return NextResponse.json({
      success: true,
      data: {
        stats,
        coreWebVitals,
        period,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Error fetching performance analytics:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch performance analytics' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Helper functions
function calculateAverage(data: unknown[], field: string): number {
  const values = data
    .map((item) => item[field])
    .filter((val) => val !== null && val !== undefined);
  if (values.length === 0) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

function calculatePercentile(
  data: unknown[],
  field: string,
  percentile: number
): number {
  const values = data
    .map((item) => item[field])
    .filter((val) => val !== null && val !== undefined)
    .sort((a, b) => a - b);
  if (values.length === 0) return 0;
  const index = Math.ceil((percentile / 100) * values.length) - 1;
  return values[index] || 0;
}
