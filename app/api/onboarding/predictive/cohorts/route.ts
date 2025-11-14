/**
 * Predictive Analytics Cohorts API
 * 
 * Provides cohort analysis data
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

    // Check if user has permission to view cohorts
    const hasPermission = user.role === 'super_admin' || user.role === 'tenant_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const url = new URL(request.url);
    const cohortId = url.searchParams.get('cohortId');

    if (cohortId) {
      // Get specific cohort
      const cohort = await predictiveAnalyticsService.getCohortAnalysis(cohortId);
      
      if (!cohort) {
        return NextResponse.json({ error: 'Cohort not found' }, { status: 404 });
      }
      
      return NextResponse.json({
        success: true,
        data: cohort
      });
    } else {
      // Get all cohorts
      const cohorts = predictiveAnalyticsService.getAllCohorts();
      
      return NextResponse.json({
        success: true,
        data: cohorts
      });
    }
  } catch (error) {
    logger.error('Failed to get cohorts', error);
    return NextResponse.json(
      { error: 'Failed to fetch cohorts' },
      { status: 500 }
    );
  }
}
