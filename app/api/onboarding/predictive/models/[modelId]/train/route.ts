/**
 * Train ML Model API
 * 
 * Trains a specific ML model
 */

import { NextRequest, NextResponse } from 'next/server';
import { predictiveAnalyticsService } from '@/lib/onboarding/predictive-analytics.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function POST(
  request: NextRequest,
  { params }: { params: { modelId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to train models
    const hasPermission = user.role === 'super_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { modelId } = params;

    if (!modelId) {
      return NextResponse.json(
        { error: 'Model ID is required' },
        { status: 400 }
      );
    }

    const success = await predictiveAnalyticsService.trainModel(modelId);
    
    if (!success) {
      return NextResponse.json(
        { error: 'Failed to train model' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Model training started successfully'
    });
  } catch (error) {
    logger.error('Failed to train model', error);
    return NextResponse.json(
      { error: 'Failed to train model' },
      { status: 500 }
    );
  }
}
