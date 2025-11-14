/**
 * Message Template Use API Route
 * 
 * API endpoint for using message templates
 */

import { NextRequest, NextResponse } from 'next/server';
import { communicationService } from '@/lib/communication/communication.service';
import { getCurrentUser } from '@/lib/auth';

// POST /api/communication/templates/[templateId]/use - Use message template
export async function POST(
  request: NextRequest,
  { params }: { params: { templateId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { contextType, contextId, variables } = body;

    await communicationService.useMessageTemplate(
      params.templateId,
      user.id,
      contextType,
      contextId,
      variables
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to use template:', error);
    return NextResponse.json({ error: 'Failed to use template' }, { status: 500 });
  }
}
