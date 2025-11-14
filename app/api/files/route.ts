/**
 * File Management API Routes
 * 
 * Comprehensive API endpoints for file operations
 */

import { NextRequest, NextResponse } from 'next/server';
import { fileManagementService } from '@/lib/file-management/file-management.service';
import { getCurrentUser } from '@/lib/auth';

// Upload file
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const category = formData.get('category') as string;
    const tags = formData.get('tags') as string;
    const isPublic = formData.get('isPublic') === 'true';
    const metadata = formData.get('metadata') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const tagsArray = tags ? tags.split(',').map(tag => tag.trim()) : [];
    const metadataObj = metadata ? JSON.parse(metadata) : {};

    const uploadedFile = await fileManagementService.uploadFile(
      fileBuffer,
      file.name,
      file.type,
      {
        userId: user.id,
        tenantId: user.tenantId,
        organizationId: user.organizationId,
        category,
        tags: tagsArray,
        isPublic,
        metadata: metadataObj
      }
    );

    return NextResponse.json({ success: true, file: uploadedFile });
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}

// Get files with search and filtering
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const options = {
      query: searchParams.get('query') || undefined,
      category: searchParams.get('category') || undefined,
      tags: searchParams.get('tags')?.split(',') || undefined,
      userId: searchParams.get('userId') || user.id,
      tenantId: searchParams.get('tenantId') || user.tenantId,
      organizationId: searchParams.get('organizationId') || user.organizationId,
      isPublic: searchParams.get('isPublic') === 'true' ? true : undefined,
      isStarred: searchParams.get('isStarred') === 'true' ? true : undefined,
      dateFrom: searchParams.get('dateFrom') ? new Date(searchParams.get('dateFrom')!) : undefined,
      dateTo: searchParams.get('dateTo') ? new Date(searchParams.get('dateTo')!) : undefined,
      sizeMin: searchParams.get('sizeMin') ? parseInt(searchParams.get('sizeMin')!) : undefined,
      sizeMax: searchParams.get('sizeMax') ? parseInt(searchParams.get('sizeMax')!) : undefined,
      mimeTypes: searchParams.get('mimeTypes')?.split(',') || undefined,
      sortBy: (searchParams.get('sortBy') as any) || 'createdAt',
      sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20
    };

    const result = await fileManagementService.searchFiles(options);
    return NextResponse.json(result);
  } catch (error) {
    console.error('File search error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
