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

    // Check if user has permission to manage tenant feature flags
    if (!user.hasPermission('admin:feature_flags_tenant')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    if (!user.tenantId) {
      return NextResponse.json(
        { error: 'User must belong to a tenant' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { isEnabled, rolloutPercentage, conditions } = body;

    const featureFlagService = new FeatureFlagService();
    const tenantFlag = await featureFlagService.setTenantFeatureFlag(
      params.flagId,
      user.tenantId,
      {
        isEnabled,
        rolloutPercentage,
        conditions,
      }
    );

    logger.info('Tenant feature flag set via API', {
      context: 'tenant-feature-flag-post-api',
      details: {
        flagId: params.flagId,
        tenantId: user.tenantId,
        setBy: user.id,
        data: body,
      }
    });

    return NextResponse.json({ tenantFlag });
  } catch (error) {
    logger.error('Failed to set tenant feature flag', error as Error, {
      context: 'tenant-feature-flag-post-api',
      details: { flagId: params.flagId }
    });
    
    return NextResponse.json(
      { error: 'Failed to set tenant feature flag' },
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

    // Check if user has permission to manage tenant feature flags
    if (!user.hasPermission('admin:feature_flags_tenant')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    if (!user.tenantId) {
      return NextResponse.json(
        { error: 'User must belong to a tenant' },
        { status: 400 }
      );
    }

    const featureFlagService = new FeatureFlagService();
    
    // Remove tenant-specific flag by setting it to disabled
    await featureFlagService.setTenantFeatureFlag(
      params.flagId,
      user.tenantId,
      {
        isEnabled: false,
        rolloutPercentage: 0,
        conditions: null,
      }
    );

    logger.info('Tenant feature flag removed via API', {
      context: 'tenant-feature-flag-delete-api',
      details: {
        flagId: params.flagId,
        tenantId: user.tenantId,
        removedBy: user.id,
      }
    });

    return NextResponse.json({ message: 'Tenant feature flag removed successfully' });
  } catch (error) {
    logger.error('Failed to remove tenant feature flag', error as Error, {
      context: 'tenant-feature-flag-delete-api',
      details: { flagId: params.flagId }
    });
    
    return NextResponse.json(
      { error: 'Failed to remove tenant feature flag' },
      { status: 500 }
    );
  }
}
