/**
 * Interactive Checklist Leaderboard API
 * 
 * Provides leaderboard for the interactive checklist
 */

import { NextRequest, NextResponse } from 'next/server';
import { interactiveChecklistService } from '@/lib/onboarding/checklist.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get('limit') || '10');

    const leaderboard = await interactiveChecklistService.getLeaderboard(limit);
    
    return NextResponse.json({
      success: true,
      data: leaderboard
    });
  } catch (error) {
    logger.error('Failed to get checklist leaderboard', error);
    return NextResponse.json(
      { error: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}
