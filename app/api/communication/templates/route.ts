/**
 * Message Templates API Routes
 * 
 * API endpoints for message templates functionality
 */

import { NextRequest, NextResponse } from 'next/server';
import { communicationService } from '@/lib/communication/communication.service';
import { getCurrentUser } from '@/lib/auth';

// GET /api/communication/templates - Get message templates
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const isPublic = searchParams.get('isPublic');

    const filters: any = {};
    if (category) filters.category = category;
    if (isPublic !== null) filters.isPublic = isPublic === 'true';

    const templates = await communicationService.getMessageTemplates(filters);
    
    return NextResponse.json({ templates });
  } catch (error) {
    console.error('Failed to get templates:', error);
    return NextResponse.json({ error: 'Failed to get templates' }, { status: 500 });
  }
}

// POST /api/communication/templates - Create message template
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, category, content, variables, isActive = true, isPublic = false } = body;

    const template = await communicationService.createMessageTemplate({
      name,
      description,
      category,
      content,
      variables: variables || [],
      isActive,
      isPublic,
      createdBy: user.id,
      tenantId: user.tenantId,
      organizationId: user.organizationId
    });

    return NextResponse.json({ template });
  } catch (error) {
    console.error('Failed to create template:', error);
    return NextResponse.json({ error: 'Failed to create template' }, { status: 500 });
  }
}
