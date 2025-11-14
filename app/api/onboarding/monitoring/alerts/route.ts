/**
 * Onboarding Monitoring Alerts API
 * 
 * Manages alerts for onboarding system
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

    // Check if user has permission to view alerts
    const hasPermission = user.role === 'super_admin' || user.role === 'tenant_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const alerts = onboardingMonitoringService.getAllAlerts();
    
    return NextResponse.json({
      success: true,
      data: alerts
    });
  } catch (error) {
    logger.error('Failed to get monitoring alerts', error);
    return NextResponse.json(
      { error: 'Failed to fetch alerts' },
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

    // Check if user has permission to create alerts
    const hasPermission = user.role === 'super_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { type, severity, title, message, metadata } = body;

    if (!type || !severity || !title || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const alert = await onboardingMonitoringService.createAlert({
      type,
      severity,
      title,
      message,
      metadata
    });
    
    return NextResponse.json({
      success: true,
      data: alert
    });
  } catch (error) {
    logger.error('Failed to create monitoring alert', error);
    return NextResponse.json(
      { error: 'Failed to create alert' },
      { status: 500 }
    );
  }
}
