/**
 * Predictive Analytics Models API
 * 
 * Provides ML model information and management
 */

import { NextRequest, NextResponse } from 'next/server';
import { predictiveAnalyticsService } from '@/lib/onboarding/predictive-analytics.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to view models
    const hasPermission = user.role === 'super_admin' || user.role === 'tenant_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const models = predictiveAnalyticsService.getMLModels();
    
    return NextResponse.json({
      success: true,
      data: models
    });
  } catch (error) {
    logger.error('Failed to get models', error);
    return NextResponse.json(
      { error: 'Failed to fetch models' },
      { status: 500 }
    );
  }
}
