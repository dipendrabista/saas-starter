/**
 * Chat API Routes
 * 
 * API endpoints for chat functionality
 */

import { NextRequest, NextResponse } from 'next/server';
import { communicationService } from '@/lib/communication/communication.service';
import { getCurrentUser } from '@/lib/auth';

// GET /api/communication/chat/rooms - Get user's chat rooms
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');

    const rooms = await communicationService.getUserChatRooms(user.id, tenantId || undefined);
    
    return NextResponse.json({ rooms });
  } catch (error) {
    console.error('Failed to get chat rooms:', error);
    return NextResponse.json({ error: 'Failed to get chat rooms' }, { status: 500 });
  }
}

// POST /api/communication/chat/rooms - Create new chat room
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, type, isPrivate, participants } = body;

    const room = await communicationService.createChatRoom({
      name,
      description,
      type,
      isPrivate: isPrivate || false,
      isActive: true,
      createdBy: user.id,
      tenantId: user.tenantId,
      organizationId: user.organizationId
    });

    // Add participants
    if (participants && participants.length > 0) {
      for (const participantId of participants) {
        await communicationService.addParticipant(room.id, participantId);
      }
    }

    // Add creator as participant
    await communicationService.addParticipant(room.id, user.id, 'OWNER');

    return NextResponse.json({ room });
  } catch (error) {
    console.error('Failed to create chat room:', error);
    return NextResponse.json({ error: 'Failed to create chat room' }, { status: 500 });
  }
}
