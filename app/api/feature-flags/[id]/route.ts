import { NextRequest, NextResponse } from 'next/server';
import { FeatureFlagService } from '@/lib/feature-flags/feature-flag-service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const featureFlagService = new FeatureFlagService();
    const featureFlag = await featureFlagService.getFeatureFlagByName(params.id);

    if (!featureFlag) {
      return NextResponse.json(
        { error: 'Feature flag not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ featureFlag });
  } catch (error) {
    logger.error('Failed to fetch feature flag', error as Error, {
      context: 'feature-flag-get-api',
      details: { flagId: params.id }
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch feature flag' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user has permission to update feature flags
    if (!user.hasPermission('admin:feature_flags_update')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { description, isEnabled, rolloutPercentage, conditions } = body;

    const featureFlagService = new FeatureFlagService();
    const featureFlag = await featureFlagService.updateFeatureFlag(params.id, {
      description,
      isEnabled,
      rolloutPercentage,
      conditions,
    });

    logger.info('Feature flag updated via API', {
      context: 'feature-flag-put-api',
      details: {
        featureFlagId: params.id,
        updatedBy: user.id,
        updates: body,
      }
    });

    return NextResponse.json({ featureFlag });
  } catch (error) {
    logger.error('Failed to update feature flag', error as Error, {
      context: 'feature-flag-put-api',
      details: { flagId: params.id }
    });
    
    return NextResponse.json(
      { error: 'Failed to update feature flag' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user has permission to delete feature flags
    if (!user.hasPermission('admin:feature_flags_delete')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const featureFlagService = new FeatureFlagService();
    await featureFlagService.deleteFeatureFlag(params.id);

    logger.info('Feature flag deleted via API', {
      context: 'feature-flag-delete-api',
      details: {
        featureFlagId: params.id,
        deletedBy: user.id,
      }
    });

    return NextResponse.json({ message: 'Feature flag deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete feature flag', error as Error, {
      context: 'feature-flag-delete-api',
      details: { flagId: params.id }
    });
    
    return NextResponse.json(
      { error: 'Failed to delete feature flag' },
      { status: 500 }
    );
  }
}
