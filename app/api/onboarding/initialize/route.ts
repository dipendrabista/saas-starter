import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { onboardingService } from '@/lib/onboarding/onboarding.service';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await onboardingService.initializeUserOnboarding(user.id);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('Failed to initialize user onboarding', error);
    return NextResponse.json(
      { error: 'Failed to initialize user onboarding' },
      { status: 500 }
    );
  }
}
