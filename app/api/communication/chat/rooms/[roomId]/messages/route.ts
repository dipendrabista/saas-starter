/**
 * Chat Messages API Routes
 * 
 * API endpoints for chat messages
 */

import { NextRequest, NextResponse } from 'next/server';
import { communicationService } from '@/lib/communication/communication.service';
import { getCurrentUser } from '@/lib/auth';

// GET /api/communication/chat/rooms/[roomId]/messages - Get messages for a room
export async function GET(
  request: NextRequest,
  { params }: { params: { roomId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const messages = await communicationService.getChatMessages(params.roomId, limit, offset);
    
    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Failed to get messages:', error);
    return NextResponse.json({ error: 'Failed to get messages' }, { status: 500 });
  }
}

// POST /api/communication/chat/rooms/[roomId]/messages - Send a message
export async function POST(
  request: NextRequest,
  { params }: { params: { roomId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { content, messageType = 'text', replyToId, attachments, metadata } = body;

    const message = await communicationService.sendMessage({
      roomId: params.roomId,
      userId: user.id,
      content,
      messageType,
      replyToId,
      isPinned: false,
      attachments,
      metadata
    });

    // Process mentions in the message
    await communicationService.processMentions(content, 'chat', params.roomId, user.id);

    return NextResponse.json({ message });
  } catch (error) {
    console.error('Failed to send message:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
