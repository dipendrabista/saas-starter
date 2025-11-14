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

    // Check if user has permission to view feature flag stats
    if (!user.hasPermission('admin:feature_flags_view')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const stats = await FeatureFlagService.getFeatureFlagStats();

    return NextResponse.json({ stats });
  } catch (error) {
    logger.error('Failed to fetch feature flag stats', error as Error, {
      context: 'feature-flag-stats-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch feature flag stats' },
      { status: 500 }
    );
  }
}
