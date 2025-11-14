/**
 * Comments API Routes
 * 
 * API endpoints for comment functionality
 */

import { NextRequest, NextResponse } from 'next/server';
import { communicationService } from '@/lib/communication/communication.service';
import { getCurrentUser } from '@/lib/auth';

// GET /api/communication/comments - Get comments for content
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const contentType = searchParams.get('contentType');
    const contentId = searchParams.get('contentId');

    if (!contentType || !contentId) {
      return NextResponse.json({ error: 'Missing contentType or contentId' }, { status: 400 });
    }

    const comments = await communicationService.getComments(contentType, contentId);
    
    return NextResponse.json({ comments });
  } catch (error) {
    console.error('Failed to get comments:', error);
    return NextResponse.json({ error: 'Failed to get comments' }, { status: 500 });
  }
}

// POST /api/communication/comments - Add a comment
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { content, contentType, contentId, parentId, attachments, metadata } = body;

    const comment = await communicationService.addComment({
      content,
      contentType,
      contentId,
      userId: user.id,
      parentId,
      isEdited: false,
      isDeleted: false,
      attachments,
      metadata
    });

    // Process mentions in the comment
    await communicationService.processMentions(content, 'comment', comment.id, user.id);

    return NextResponse.json({ comment });
  } catch (error) {
    console.error('Failed to add comment:', error);
    return NextResponse.json({ error: 'Failed to add comment' }, { status: 500 });
  }
}
