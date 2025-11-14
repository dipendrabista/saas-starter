import { NextRequest, NextResponse } from 'next/server';
import { FeatureFlagService } from '@/lib/feature-flags/feature-flag-service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user has permission to view feature flags
    if (!user.hasPermission('admin:feature_flags_view')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const featureFlags = await FeatureFlagService.getAllFeatureFlags();

    return NextResponse.json({ featureFlags });
  } catch (error) {
    logger.error('Failed to fetch feature flags', error as Error, {
      context: 'feature-flags-get-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch feature flags' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user has permission to create feature flags
    if (!user.hasPermission('admin:feature_flags_create')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, description, isEnabled, scope, rolloutPercentage, conditions } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Feature flag name is required' },
        { status: 400 }
      );
    }

    const featureFlagService = new FeatureFlagService();
    const featureFlag = await featureFlagService.createFeatureFlag({
      name,
      description,
      isEnabled,
      scope,
      rolloutPercentage,
      conditions,
    });

    logger.info('Feature flag created via API', {
      context: 'feature-flags-post-api',
      details: {
        featureFlagId: featureFlag.id,
        name: featureFlag.name,
        createdBy: user.id,
      }
    });

    return NextResponse.json({ featureFlag });
  } catch (error) {
    logger.error('Failed to create feature flag', error as Error, {
      context: 'feature-flags-post-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to create feature flag' },
      { status: 500 }
    );
  }
}
