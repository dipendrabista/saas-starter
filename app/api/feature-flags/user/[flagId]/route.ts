import { NextRequest, NextResponse } from 'next/server';
import { FeatureFlagService } from '@/lib/feature-flags/feature-flag-service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function POST(
  request: NextRequest,
  { params }: { params: { flagId: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user has permission to manage user feature flags
    if (!user.hasPermission('admin:feature_flags_user')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { isEnabled, conditions } = body;

    const featureFlagService = new FeatureFlagService();
    const userFlag = await featureFlagService.setUserFeatureFlag(
      params.flagId,
      user.id,
      {
        isEnabled,
        conditions,
      }
    );

    logger.info('User feature flag set via API', {
      context: 'user-feature-flag-post-api',
      details: {
        flagId: params.flagId,
        userId: user.id,
        data: body,
      }
    });

    return NextResponse.json({ userFlag });
  } catch (error) {
    logger.error('Failed to set user feature flag', error as Error, {
      context: 'user-feature-flag-post-api',
      details: { flagId: params.flagId }
    });
    
    return NextResponse.json(
      { error: 'Failed to set user feature flag' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { flagId: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user has permission to manage user feature flags
    if (!user.hasPermission('admin:feature_flags_user')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const featureFlagService = new FeatureFlagService();
    
    // Remove user-specific flag by setting it to disabled
    await featureFlagService.setUserFeatureFlag(
      params.flagId,
      user.id,
      {
        isEnabled: false,
        conditions: null,
      }
    );

    logger.info('User feature flag removed via API', {
      context: 'user-feature-flag-delete-api',
      details: {
        flagId: params.flagId,
        userId: user.id,
      }
    });

    return NextResponse.json({ message: 'User feature flag removed successfully' });
  } catch (error) {
    logger.error('Failed to remove user feature flag', error as Error, {
      context: 'user-feature-flag-delete-api',
      details: { flagId: params.flagId }
    });
    
    return NextResponse.json(
      { error: 'Failed to remove user feature flag' },
      { status: 500 }
    );
  }
}
