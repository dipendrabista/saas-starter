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
    const { context } = body;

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
    const features = await featureFlagService.getEnabledFeatures(evaluationContext);

    logger.info('Enabled features fetched', {
      context: 'feature-flag-enabled-api',
      details: {
        userId: user.id,
        tenantId: user.tenantId,
        featureCount: features.length,
      }
    });

    return NextResponse.json({ features });
  } catch (error) {
    logger.error('Failed to fetch enabled features', error as Error, {
      context: 'feature-flag-enabled-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch enabled features' },
      { status: 500 }
    );
  }
}
