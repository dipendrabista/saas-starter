/**
 * File Sharing API Routes
 */

import { NextRequest, NextResponse } from 'next/server';
import { fileManagementService } from '@/lib/file-management/file-management.service';
import { getCurrentUser } from '@/lib/auth';

// Create share link
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { fileId, permissions, password, expiresAt, maxDownloads, maxViews, allowComments } = body;

    const shareLink = await fileManagementService.createShareLink(fileId, user.id, {
      permissions,
      password,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      maxDownloads,
      maxViews,
      allowComments
    });

    return NextResponse.json({ success: true, shareLink });
  } catch (error) {
    console.error('Create share link error:', error);
    return NextResponse.json({ error: 'Failed to create share link' }, { status: 500 });
  }
}

// Get share links for a file
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get('fileId');

    if (!fileId) {
      return NextResponse.json({ error: 'File ID required' }, { status: 400 });
    }

    const shareLinks = await prisma.fileShare.findMany({
      where: { fileId },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ success: true, shareLinks });
  } catch (error) {
    console.error('Get share links error:', error);
    return NextResponse.json({ error: 'Failed to get share links' }, { status: 500 });
  }
}
