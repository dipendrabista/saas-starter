/**
 * Individual File API Routes
 */

import { NextRequest, NextResponse } from 'next/server';
import { fileManagementService } from '@/lib/file-management/file-management.service';
import { getCurrentUser } from '@/lib/auth';

// Get specific file
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    const file = await fileManagementService.getFile(params.id, user?.id);
    
    return NextResponse.json({ success: true, file });
  } catch (error) {
    console.error('Get file error:', error);
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
}

// Update file
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, tags, isStarred, isPublic, metadata } = body;

    // Update file in database
    const updatedFile = await prisma.fileStorage.update({
      where: { id: params.id },
      data: {
        name,
        tags,
        isStarred,
        isPublic,
        metadata
      }
    });

    return NextResponse.json({ success: true, file: updatedFile });
  } catch (error) {
    console.error('Update file error:', error);
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}

// Delete file
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await fileManagementService.deleteFile(params.id, user.id);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete file error:', error);
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}
