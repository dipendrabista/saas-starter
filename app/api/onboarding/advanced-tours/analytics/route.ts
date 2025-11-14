/**
 * Advanced Tours Analytics API
 * 
 * Provides analytics for advanced tours
 */

import { NextRequest, NextResponse } from 'next/server';
import { advancedTourService } from '@/lib/onboarding/advanced-tour.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to view analytics
    const hasPermission = user.role === 'super_admin' || user.role === 'tenant_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const url = new URL(request.url);
    const tourId = url.searchParams.get('tourId');

    if (!tourId) {
      return NextResponse.json(
        { error: 'TourId is required' },
        { status: 400 }
      );
    }

    const analytics = await advancedTourService.getTourAnalytics(tourId);
    
    if (!analytics) {
      return NextResponse.json({ error: 'Analytics not found' }, { status: 404 });
    }
    
    return NextResponse.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    logger.error('Failed to get tour analytics', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
