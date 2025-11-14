/**
 * Comment Reactions API Route
 * 
 * API endpoint for comment reactions
 */

import { NextRequest, NextResponse } from 'next/server';
import { communicationService } from '@/lib/communication/communication.service';
import { getCurrentUser } from '@/lib/auth';

// POST /api/communication/comments/[commentId]/reactions - Add reaction to comment
export async function POST(
  request: NextRequest,
  { params }: { params: { commentId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { emoji } = body;

    const reaction = await communicationService.addCommentReaction({
      commentId: params.commentId,
      userId: user.id,
      emoji
    });

    return NextResponse.json({ reaction });
  } catch (error) {
    console.error('Failed to add reaction:', error);
    return NextResponse.json({ error: 'Failed to add reaction' }, { status: 500 });
  }
}
