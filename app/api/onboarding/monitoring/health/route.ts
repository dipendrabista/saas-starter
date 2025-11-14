/**
 * Onboarding System Health API
 * 
 * Provides system health information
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

    // Check if user has permission to view system health
    const hasPermission = user.role === 'super_admin' || user.role === 'tenant_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const systemHealth = await onboardingMonitoringService.getSystemHealth();
    
    return NextResponse.json({
      success: true,
      data: systemHealth
    });
  } catch (error) {
    logger.error('Failed to get system health', error);
    return NextResponse.json(
      { error: 'Failed to fetch system health' },
      { status: 500 }
    );
  }
}
