/**
 * Mentions API Routes
 * 
 * API endpoints for mentions functionality
 */

import { NextRequest, NextResponse } from 'next/server';
import { communicationService } from '@/lib/communication/communication.service';
import { getCurrentUser } from '@/lib/auth';

// GET /api/communication/mentions - Get user mentions
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const mentions = await communicationService.getUserMentions(user.id, limit, offset);
    
    return NextResponse.json({ mentions });
  } catch (error) {
    console.error('Failed to get mentions:', error);
    return NextResponse.json({ error: 'Failed to get mentions' }, { status: 500 });
  }
}

// POST /api/communication/mentions - Create a mention
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { mentionedUserId, contextType, contextId, content } = body;

    const mention = await communicationService.createMention({
      mentionedUserId,
      mentionerId: user.id,
      contextType,
      contextId,
      content,
      isRead: false
    });

    return NextResponse.json({ mention });
  } catch (error) {
    console.error('Failed to create mention:', error);
    return NextResponse.json({ error: 'Failed to create mention' }, { status: 500 });
  }
}
