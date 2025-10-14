/**
 * Audit Logs API
 *
 * Fetch and query audit logs
 */

import { NextRequest, NextResponse } from 'next/server';
import { prismaAudit } from '@/lib/audit';
import { withAuth } from '@/lib/auth/middleware';

// GET /api/audit/logs - Get audit logs
export const GET = withAuth(async (request: NextRequest, { user }: any) => {
  try {
    // Only admins can view audit logs
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized to view audit logs' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const category = searchParams.get('category');
    const severity = searchParams.get('severity');
    const userId = searchParams.get('userId');
    const tenantId = searchParams.get('tenantId') || user.tenantId;
    const search = searchParams.get('search');
    const offset = (page - 1) * limit;

    // Get audit trail using search function for more flexibility
    const searchQuery: any = {
      tenantId,
      limit,
      offset,
    };

    if (userId) searchQuery.actorId = userId;
    if (category && category !== 'all') searchQuery.category = category;
    if (severity && severity !== 'all') searchQuery.severity = severity;
    if (search) searchQuery.search = search;

    // Get audit logs using search function
    const logs = await prismaAudit.search(searchQuery);

    // Get total count for pagination (this is approximate since we're filtering)
    const totalCount = logs.length;
    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
      logs,
      totalPages,
      totalCount,
      pagination: {
        page,
        limit,
        totalPages,
        totalCount,
      },
    });
  } catch (error: any) {
    console.error('Failed to fetch audit logs:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });
    return NextResponse.json(
      {
        error: 'Failed to fetch audit logs',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
});
