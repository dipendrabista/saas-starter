/**
 * Predictive Analytics Predictions API
 * 
 * Provides user predictions and recommendations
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

    // Check if user has permission to view predictions
    const hasPermission = user.role === 'super_admin' || user.role === 'tenant_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');

    if (userId) {
      // Get specific user prediction
      const prediction = await predictiveAnalyticsService.getUserPrediction(userId);
      
      if (!prediction) {
        return NextResponse.json({ error: 'Prediction not found' }, { status: 404 });
      }
      
      return NextResponse.json({
        success: true,
        data: prediction
      });
    } else {
      // Get all predictions from database
      const predictions = await predictiveAnalyticsService.getAllUserPredictions();
      
      return NextResponse.json({
        success: true,
        data: predictions
      });
    }
  } catch (error) {
    logger.error('Failed to get predictions', error);
    return NextResponse.json(
      { error: 'Failed to fetch predictions' },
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
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Generate prediction for user
    const prediction = await predictiveAnalyticsService.getUserPrediction(userId);
    const recommendations = await predictiveAnalyticsService.generateRecommendations(userId);
    
    if (!prediction) {
      return NextResponse.json({ error: 'Failed to generate prediction' }, { status: 500 });
    }

    // Add recommendations to prediction
    prediction.recommendations = recommendations;
    
    return NextResponse.json({
      success: true,
      data: prediction
    });
  } catch (error) {
    logger.error('Failed to generate prediction', error);
    return NextResponse.json(
      { error: 'Failed to generate prediction' },
      { status: 500 }
    );
  }
}
