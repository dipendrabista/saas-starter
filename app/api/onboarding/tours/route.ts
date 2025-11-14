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

    const tours = await onboardingService.getUserTours(user.id);
    
    return NextResponse.json({ tours });
  } catch (error) {
    logger.error('Failed to get onboarding tours', error);
    return NextResponse.json(
      { error: 'Failed to get onboarding tours' },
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

    const { tourId, skipped = false } = await request.json();
    
    if (!tourId) {
      return NextResponse.json(
        { error: 'Tour ID is required' },
        { status: 400 }
      );
    }

    await onboardingService.completeTour(user.id, tourId, skipped);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('Failed to complete onboarding tour', error);
    return NextResponse.json(
      { error: 'Failed to complete onboarding tour' },
      { status: 500 }
    );
  }
}
