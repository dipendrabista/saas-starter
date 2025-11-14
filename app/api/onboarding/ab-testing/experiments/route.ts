/**
 * A/B Testing Experiments API
 * 
 * Manages A/B testing experiments
 */

import { NextRequest, NextResponse } from 'next/server';
import { abTestingService } from '@/lib/onboarding/ab-testing.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to view experiments
    const hasPermission = user.role === 'super_admin' || user.role === 'tenant_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const experiments = abTestingService.getExperiments();
    
    return NextResponse.json({
      success: true,
      data: experiments
    });
  } catch (error) {
    logger.error('Failed to get experiments', error);
    return NextResponse.json(
      { error: 'Failed to fetch experiments' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to create experiments
    const hasPermission = user.role === 'super_admin';
    if (!hasPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, hypothesis, targetAudience, variants, metrics } = body;

    if (!name || !description || !hypothesis || !targetAudience || !variants || !metrics) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const experiment = await abTestingService.createExperiment({
      name,
      description,
      hypothesis,
      status: 'draft',
      startDate: new Date(),
      targetAudience,
      variants,
      metrics
    });
    
    return NextResponse.json({
      success: true,
      data: experiment
    });
  } catch (error) {
    logger.error('Failed to create experiment', error);
    return NextResponse.json(
      { error: 'Failed to create experiment' },
      { status: 500 }
    );
  }
}
