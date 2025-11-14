/**
 * Skip Smart Onboarding Step API
 * 
 * Marks a step as skipped in the smart onboarding flow
 */

import { NextRequest, NextResponse } from 'next/server';
import { smartOnboardingFlowService } from '@/lib/onboarding/smart-flow.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { stepId } = body;

    if (!stepId) {
      return NextResponse.json(
        { error: 'Step ID is required' },
        { status: 400 }
      );
    }

    // Track step skip
    await smartOnboardingFlowService.trackUserEvent(user.id, 'step_skipped', { stepId });
    
    return NextResponse.json({
      success: true,
      message: 'Step skipped successfully'
    });
  } catch (error) {
    logger.error('Failed to skip smart flow step', error);
    return NextResponse.json(
      { error: 'Failed to skip step' },
      { status: 500 }
    );
  }
}
