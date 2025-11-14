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

    const recommendations = await onboardingService.getUserRecommendations(user.id);
    
    return NextResponse.json({ recommendations });
  } catch (error) {
    logger.error('Failed to get onboarding recommendations', error);
    return NextResponse.json(
      { error: 'Failed to get onboarding recommendations' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const recommendationId = searchParams.get('id');
    
    if (!recommendationId) {
      return NextResponse.json(
        { error: 'Recommendation ID is required' },
        { status: 400 }
      );
    }

    await onboardingService.dismissRecommendation(user.id, recommendationId);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('Failed to dismiss onboarding recommendation', error);
    return NextResponse.json(
      { error: 'Failed to dismiss onboarding recommendation' },
      { status: 500 }
    );
  }
}
