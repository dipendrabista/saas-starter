/**
 * A/B Testing Experiment Results API
 * 
 * Provides results for a specific experiment
 */

import { NextRequest, NextResponse } from 'next/server';
import { abTestingService } from '@/lib/onboarding/ab-testing.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function GET(
  request: NextRequest,
  { params }: { params: { experimentId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to view results
    const hasPermission = user.role === 'super_admin' || user.role === 'tenant_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { experimentId } = params;

    if (!experimentId) {
      return NextResponse.json(
        { error: 'Experiment ID is required' },
        { status: 400 }
      );
    }

    const results = await abTestingService.getExperimentResults(experimentId);
    
    if (!results) {
      return NextResponse.json(
        { error: 'Experiment not found or no results available' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: results
    });
  } catch (error) {
    logger.error('Failed to get experiment results', error);
    return NextResponse.json(
      { error: 'Failed to fetch results' },
      { status: 500 }
    );
  }
}
