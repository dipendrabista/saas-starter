/**
 * Advanced Tours API
 * 
 * Manages advanced tour system
 */

import { NextRequest, NextResponse } from 'next/server';
import { advancedTourService } from '@/lib/onboarding/advanced-tour.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const tourId = url.searchParams.get('tourId');

    if (tourId) {
      // Get specific tour
      const result = await advancedTourService.getTourForUser(user.id, tourId);
      
      if (!result) {
        return NextResponse.json({ error: 'Tour not found' }, { status: 404 });
      }
      
      return NextResponse.json({
        success: true,
        data: result
      });
    } else {
      // Get all tours
      const tours = advancedTourService.getActiveTours();
      
      return NextResponse.json({
        success: true,
        data: tours
      });
    }
  } catch (error) {
    logger.error('Failed to get tours', error);
    return NextResponse.json(
      { error: 'Failed to fetch tours' },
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

    const body = await request.json();
    const { action, tourId, stepId, data } = body;

    if (!action || !tourId) {
      return NextResponse.json(
        { error: 'Action and tourId are required' },
        { status: 400 }
      );
    }

    switch (action) {
      case 'start':
        const progress = await advancedTourService.startTour(user.id, tourId);
        return NextResponse.json({
          success: true,
          data: progress
        });

      case 'complete_step':
        if (!stepId) {
          return NextResponse.json(
            { error: 'StepId is required for complete_step action' },
            { status: 400 }
          );
        }
        const completed = await advancedTourService.completeStep(user.id, tourId, stepId, data);
        return NextResponse.json({
          success: true,
          data: { completed }
        });

      case 'skip_step':
        if (!stepId) {
          return NextResponse.json(
            { error: 'StepId is required for skip_step action' },
            { status: 400 }
          );
        }
        const skipped = await advancedTourService.skipStep(user.id, tourId, stepId);
        return NextResponse.json({
          success: true,
          data: { skipped }
        });

      case 'track_interaction':
        if (!stepId) {
          return NextResponse.json(
            { error: 'StepId is required for track_interaction action' },
            { status: 400 }
          );
        }
        await advancedTourService.trackInteraction(user.id, tourId, stepId, data?.action || 'interaction', data);
        return NextResponse.json({
          success: true,
          message: 'Interaction tracked'
        });

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    logger.error('Failed to handle tour action', error);
    return NextResponse.json(
      { error: 'Failed to process tour action' },
      { status: 500 }
    );
  }
}
