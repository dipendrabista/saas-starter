/**
 * Smart Onboarding Flow API
 * 
 * Provides personalized onboarding flows based on user profile
 */

import { NextRequest, NextResponse } from 'next/server';
import { smartOnboardingFlowService } from '@/lib/onboarding/smart-flow.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const flow = await smartOnboardingFlowService.getPersonalizedFlow(user.id);
    
    if (!flow) {
      return NextResponse.json({ error: 'No personalized flow found' }, { status: 404 });
    }
    
    return NextResponse.json({
      success: true,
      data: { flow }
    });
  } catch (error) {
    logger.error('Failed to get smart onboarding flow', error);
    return NextResponse.json(
      { error: 'Failed to fetch personalized flow' },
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
    const { action, stepId, data } = body;

    if (!action || !stepId) {
      return NextResponse.json(
        { error: 'Action and stepId are required' },
        { status: 400 }
      );
    }

    // Track user event
    await smartOnboardingFlowService.trackUserEvent(user.id, action, { stepId, data });
    
    return NextResponse.json({
      success: true,
      message: 'Event tracked successfully'
    });
  } catch (error) {
    logger.error('Failed to track smart flow event', error);
    return NextResponse.json(
      { error: 'Failed to track event' },
      { status: 500 }
    );
  }
}
