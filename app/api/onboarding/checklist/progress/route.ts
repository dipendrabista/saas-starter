/**
 * Interactive Checklist Progress API
 * 
 * Provides user progress for the interactive checklist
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

    const progress = await interactiveChecklistService.getUserProgress(user.id);
    
    return NextResponse.json({
      success: true,
      data: progress
    });
  } catch (error) {
    logger.error('Failed to get checklist progress', error);
    return NextResponse.json(
      { error: 'Failed to fetch progress' },
      { status: 500 }
    );
  }
}
