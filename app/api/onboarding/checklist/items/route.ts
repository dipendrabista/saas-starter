/**
 * Interactive Checklist Items API
 * 
 * Provides checklist items for the interactive checklist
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

    const items = interactiveChecklistService.getChecklistItems();
    
    return NextResponse.json({
      success: true,
      data: items
    });
  } catch (error) {
    logger.error('Failed to get checklist items', error);
    return NextResponse.json(
      { error: 'Failed to fetch items' },
      { status: 500 }
    );
  }
}
