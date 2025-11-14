/**
 * Onboarding Monitoring Events API
 * 
 * Provides real-time events for onboarding system
 */

import { NextRequest, NextResponse } from 'next/server';
import { onboardingMonitoringService } from '@/lib/onboarding/monitoring.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to view events
    const hasPermission = user.role === 'super_admin' || user.role === 'tenant_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get('limit') || '100');

    const events = onboardingMonitoringService.getRecentEvents(limit);
    
    return NextResponse.json({
      success: true,
      data: events
    });
  } catch (error) {
    logger.error('Failed to get monitoring events', error);
    return NextResponse.json(
      { error: 'Failed to fetch events' },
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
    const { action, data } = body;

    if (!action) {
      return NextResponse.json(
        { error: 'Action is required' },
        { status: 400 }
      );
    }

    await onboardingMonitoringService.trackUserEvent(user.id, action, data);
    
    return NextResponse.json({
      success: true,
      message: 'Event tracked successfully'
    });
  } catch (error) {
    logger.error('Failed to track monitoring event', error);
    return NextResponse.json(
      { error: 'Failed to track event' },
      { status: 500 }
    );
  }
}
