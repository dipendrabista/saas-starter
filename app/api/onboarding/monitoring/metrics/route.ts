/**
 * Onboarding Monitoring Metrics API
 * 
 * Provides real-time metrics for onboarding system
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

    // Check if user has permission to view monitoring
    const hasPermission = user.role === 'super_admin' || user.role === 'tenant_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const metrics = onboardingMonitoringService.getCurrentMetrics();
    
    if (!metrics) {
      return NextResponse.json({ error: 'Metrics not available' }, { status: 404 });
    }
    
    return NextResponse.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    logger.error('Failed to get monitoring metrics', error);
    return NextResponse.json(
      { error: 'Failed to fetch metrics' },
      { status: 500 }
    );
  }
}
