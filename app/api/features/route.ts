/**
 * Features API Route
 *
 * Provides database-driven features management
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { AUDIT_EVENTS } from '@/lib/audit/types';
import { logger } from '@/lib/logger';
import React from 'react';

const prisma = new PrismaClient();

// GET /api/features - Get features
export async function GET(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const category = searchParams.get('category');
    const active = searchParams.get('active');
    const popular = searchParams.get('popular');

    // Build where clause
    const where: React.FormEvent = {};

    if (tenantId) {
      where.tenantId = tenantId;
    }

    if (category && category !== 'all') {
      where.category = category;
    }

    if (active === 'true') {
      where.isActive = true;
    }

    if (popular === 'true') {
      where.isPopular = true;
    }

    // Fetch features
    const features = await prisma.feature.findMany({
      where,
      orderBy: [
        { sortOrder: 'asc' },
        { isPopular: 'desc' },
        { createdAt: 'asc' },
      ],
    });

    // Calculate stats
    const totalFeatures = await prisma.feature.count({
      where: tenantId ? { tenantId } : {},
    });

    const activeFeatures = await prisma.feature.count({
      where: {
        ...where,
        isActive: true,
      },
    });

    const popularFeatures = await prisma.feature.count({
      where: {
        ...where,
        isPopular: true,
      },
    });

    const categories = await prisma.feature.findMany({
      where: tenantId ? { tenantId } : {},
      select: {
        category: true,
      },
      distinct: ['category'],
    });

    const stats = {
      total: totalFeatures,
      active: activeFeatures,
      popular: popularFeatures,
      categories: categories.length,
    };

    // Log features access
    await audit.log(
      auditContext,
      'features.accessed',
      true,
      'Content',
      undefined,
      'Features Accessed',
      {
        tenantId,
        category,
        count: features.length,
      }
    );

    return NextResponse.json({
      success: true,
      data: features,
      stats,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Error fetching features:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch features' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST /api/features - Create feature
export async function POST(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    const body = await request.json();
    const {
      title,
      description,
      icon,
      category,
      isActive,
      isPopular,
      sortOrder,
      metadata,
      tenantId,
    } = body;

    // Validate required fields
    if (!title || !description || !icon || !category) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create feature
    const feature = await prisma.feature.create({
      data: {
        title,
        description,
        icon,
        category,
        isActive: isActive ?? true,
        isPopular: isPopular ?? false,
        sortOrder: sortOrder ?? 0,
        metadata: metadata || null,
        tenantId: tenantId || null,
      },
    });

    // Log feature creation
    await audit.log(
      auditContext,
      'feature.created',
      true,
      'Content',
      feature.id,
      'Feature Created',
      {
        title,
        category,
        tenantId,
      }
    );

    return NextResponse.json({
      success: true,
      data: feature,
      message: 'Feature created successfully',
    });
  } catch (error) {
    logger.error('Error creating feature:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Failed to create feature' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
