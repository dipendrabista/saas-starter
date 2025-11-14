/**
 * Activity Feed API Routes
 * 
 * API endpoints for activity feed functionality
 */

import { NextRequest, NextResponse } from 'next/server';
import { communicationService } from '@/lib/communication/communication.service';
import { getCurrentUser } from '@/lib/auth';

// GET /api/communication/activity - Get activity feed
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const action = searchParams.get('action');
    const objectType = searchParams.get('objectType');
    const isPublic = searchParams.get('isPublic');

    const filters: any = {};
    if (action) filters.action = action;
    if (objectType) filters.objectType = objectType;
    if (isPublic !== null) filters.isPublic = isPublic === 'true';

    const activities = await communicationService.getActivityFeed(user.id, filters, limit, offset);
    
    return NextResponse.json({ activities });
  } catch (error) {
    console.error('Failed to get activity feed:', error);
    return NextResponse.json({ error: 'Failed to get activity feed' }, { status: 500 });
  }
}

// POST /api/communication/activity - Add activity
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action, objectType, objectId, title, description, metadata, isPublic = false } = body;

    const activity = await communicationService.addActivity({
      userId: user.id,
      actorId: user.id,
      action,
      objectType,
      objectId,
      title,
      description,
      metadata,
      isPublic,
      tenantId: user.tenantId,
      organizationId: user.organizationId
    });

    return NextResponse.json({ activity });
  } catch (error) {
    console.error('Failed to add activity:', error);
    return NextResponse.json({ error: 'Failed to add activity' }, { status: 500 });
  }
}
