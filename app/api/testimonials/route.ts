/**
 * Testimonials API Route
 *
 * Provides database-driven testimonials management
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { AUDIT_EVENTS } from '@/lib/audit/types';
import { logger } from '@/lib/logger';
import React from 'react';

const prisma = new PrismaClient();

// GET /api/testimonials - Get testimonials
export async function GET(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '6');
    const tenantId = searchParams.get('tenantId');
    const verified = searchParams.get('verified');
    const rating = searchParams.get('rating');

    // Build where clause
    const where: React.FormEvent = {
      isActive: true,
    };

    if (tenantId) {
      where.tenantId = tenantId;
    }

    if (verified === 'true') {
      where.isVerified = true;
    }

    if (rating) {
      where.rating = parseInt(rating);
    }

    // Fetch testimonials
    const testimonials = await prisma.testimonial.findMany({
      where,
      orderBy: [
        { isVerified: 'desc' },
        { rating: 'desc' },
        { createdAt: 'desc' },
      ],
      take: limit,
    });

    // Calculate stats
    const totalTestimonials = await prisma.testimonial.count({
      where: tenantId ? { tenantId } : {},
    });

    const verifiedTestimonials = await prisma.testimonial.count({
      where: {
        ...where,
        isVerified: true,
      },
    });

    const averageRating = await prisma.testimonial.aggregate({
      where: tenantId ? { tenantId, isActive: true } : { isActive: true },
      _avg: {
        rating: true,
      },
    });

    const recentTestimonials = await prisma.testimonial.count({
      where: {
        ...where,
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
        },
      },
    });

    const stats = {
      total: totalTestimonials,
      averageRating: averageRating._avg.rating || 0,
      verified: verifiedTestimonials,
      recent: recentTestimonials,
    };

    // Log testimonials access
    await audit.log(
      auditContext,
      'testimonials.accessed',
      true,
      'Content',
      undefined,
      'Testimonials Accessed',
      {
        limit,
        tenantId,
        count: testimonials.length,
      }
    );

    return NextResponse.json({
      success: true,
      data: testimonials,
      stats,
      limit,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Error fetching testimonials:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch testimonials' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST /api/testimonials - Create testimonial
export async function POST(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    const body = await request.json();
    const { name, role, company, avatar, content, rating, tenantId } = body;

    // Validate required fields
    if (!name || !role || !content || !rating) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    // Create testimonial
    const testimonial = await prisma.testimonial.create({
      data: {
        name,
        role,
        company: company || null,
        avatar: avatar || null,
        content,
        rating,
        isVerified: false, // New testimonials need verification
        isActive: true,
        tenantId: tenantId || null,
      },
    });

    // Log testimonial creation
    await audit.log(
      auditContext,
      'testimonial.created',
      true,
      'Content',
      testimonial.id,
      'Testimonial Created',
      {
        name,
        rating,
        tenantId,
      }
    );

    return NextResponse.json({
      success: true,
      data: testimonial,
      message: 'Testimonial created successfully',
    });
  } catch (error) {
    logger.error('Error creating testimonial:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Failed to create testimonial' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
