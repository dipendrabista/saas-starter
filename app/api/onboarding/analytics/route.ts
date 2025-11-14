/**
 * Onboarding Analytics API
 * 
 * Provides comprehensive analytics and insights for onboarding system
 */

import { NextRequest, NextResponse } from 'next/server';
import { onboardingAnalyticsService } from '@/lib/onboarding/analytics.service';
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

    const metrics = await onboardingAnalyticsService.getOnboardingMetrics();
    
    return NextResponse.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    logger.error('Failed to get onboarding analytics', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { event, data } = body;

    if (!event) {
      return NextResponse.json(
        { error: 'Event is required' },
        { status: 400 }
      );
    }

    await onboardingAnalyticsService.trackEvent(user.id, event, data);
    
    return NextResponse.json({
      success: true,
      message: 'Event tracked successfully'
    });
  } catch (error) {
    logger.error('Failed to track onboarding event', error);
    return NextResponse.json(
      { error: 'Failed to track event' },
      { status: 500 }
    );
  }
}
