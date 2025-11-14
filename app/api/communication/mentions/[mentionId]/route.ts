/**
 * Individual Mention API Routes
 * 
 * API endpoints for individual mention operations
 */

import { NextRequest, NextResponse } from 'next/server';
import { communicationService } from '@/lib/communication/communication.service';
import { getCurrentUser } from '@/lib/auth';

// PUT /api/communication/mentions/[mentionId] - Mark mention as read
export async function PUT(
  request: NextRequest,
  { params }: { params: { mentionId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await communicationService.markMentionAsRead(params.mentionId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to mark mention as read:', error);
    return NextResponse.json({ error: 'Failed to mark mention as read' }, { status: 500 });
  }
}
