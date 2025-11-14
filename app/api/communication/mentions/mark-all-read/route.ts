/**
 * Mark All Mentions as Read API Route
 * 
 * API endpoint for marking all mentions as read
 */

import { NextRequest, NextResponse } from 'next/server';
import { communicationService } from '@/lib/communication/communication.service';
import { getCurrentUser } from '@/lib/auth';

// POST /api/communication/mentions/mark-all-read - Mark all mentions as read
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await communicationService.markAllMentionsAsRead(user.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to mark all mentions as read:', error);
    return NextResponse.json({ error: 'Failed to mark all mentions as read' }, { status: 500 });
  }
}
