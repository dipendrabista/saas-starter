/**
 * Complete Checklist Item API
 * 
 * Marks a checklist item as completed
 */

import { NextRequest, NextResponse } from 'next/server';
import { interactiveChecklistService } from '@/lib/onboarding/checklist.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { itemId } = body;

    if (!itemId) {
      return NextResponse.json(
        { error: 'Item ID is required' },
        { status: 400 }
      );
    }

    const result = await interactiveChecklistService.completeItem(user.id, itemId);
    
    return NextResponse.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Failed to complete checklist item', error);
    return NextResponse.json(
      { error: 'Failed to complete item' },
      { status: 500 }
    );
  }
}
