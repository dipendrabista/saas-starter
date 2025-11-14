/**
 * Start A/B Testing Experiment API
 * 
 * Starts a specific experiment
 */

import { NextRequest, NextResponse } from 'next/server';
import { abTestingService } from '@/lib/onboarding/ab-testing.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function POST(
  request: NextRequest,
  { params }: { params: { experimentId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to start experiments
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

    const success = await abTestingService.startExperiment(experimentId);
    
    if (!success) {
      return NextResponse.json(
        { error: 'Experiment not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Experiment started successfully'
    });
  } catch (error) {
    logger.error('Failed to start experiment', error);
    return NextResponse.json(
      { error: 'Failed to start experiment' },
      { status: 500 }
    );
  }
}
