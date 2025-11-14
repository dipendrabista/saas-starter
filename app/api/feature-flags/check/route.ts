import { NextRequest, NextResponse } from 'next/server';
import { FeatureFlagService, FeatureFlagEvaluationContext } from '@/lib/feature-flags/feature-flag-service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { flagName, context } = body;

    if (!flagName) {
      return NextResponse.json(
        { error: 'Flag name is required' },
        { status: 400 }
      );
    }

    // Build evaluation context from user data and provided context
    const evaluationContext: FeatureFlagEvaluationContext = {
      userId: user.id,
      tenantId: user.tenantId,
      userRole: user.role,
      tenantSubscription: user.tenant?.subscription,
      userCreatedAt: user.createdAt ? new Date(user.createdAt) : undefined,
      tenantCreatedAt: user.tenant?.createdAt ? new Date(user.tenant.createdAt) : undefined,
      ...context,
    };

    const featureFlagService = new FeatureFlagService();
    const isEnabled = await featureFlagService.isFeatureEnabled(flagName, evaluationContext);

    logger.info('Feature flag checked', {
      context: 'feature-flag-check-api',
      details: {
        flagName,
        userId: user.id,
        tenantId: user.tenantId,
        isEnabled,
      }
    });

    return NextResponse.json({ isEnabled });
  } catch (error) {
    logger.error('Failed to check feature flag', error as Error, {
      context: 'feature-flag-check-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to check feature flag' },
      { status: 500 }
    );
  }
}
