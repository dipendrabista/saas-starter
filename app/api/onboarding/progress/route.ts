import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { onboardingService } from '@/lib/onboarding/onboarding.service';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const progress = await onboardingService.getUserProgress(user.id);
    
    return NextResponse.json({ progress });
  } catch (error) {
    logger.error('Failed to get onboarding progress', error);
    return NextResponse.json(
      { error: 'Failed to get onboarding progress' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { stepKey, data } = await request.json();
    
    if (!stepKey) {
      return NextResponse.json(
        { error: 'Step key is required' },
        { status: 400 }
      );
    }

    await onboardingService.completeStep(user.id, stepKey, data);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('Failed to complete onboarding step', error);
    return NextResponse.json(
      { error: 'Failed to complete onboarding step' },
      { status: 500 }
    );
  }
}
