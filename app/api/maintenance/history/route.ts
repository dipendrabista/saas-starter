/**
 * Maintenance History API
 * 
 * GET /api/maintenance/history
 * Returns maintenance history for the current tenant
 */

import { NextRequest, NextResponse } from 'next/server';
import { MaintenanceService } from '@/lib/maintenance/maintenance-service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user has maintenance view permission
    if (!user.hasPermission('admin:maintenance_view')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const page = parseInt(searchParams.get('page') || '1');
    const requestedTenantId = searchParams.get('tenantId');
    
    // Determine target tenant ID
    let targetTenantId = user.tenantId;
    
    // Super admin can specify a different tenant
    if (requestedTenantId && user.hasPermission('super_admin:all')) {
      targetTenantId = requestedTenantId;
    }

    const maintenanceService = new MaintenanceService();
    const result = await maintenanceService.getMaintenanceHistoryPaginated(targetTenantId, limit, page);

    return NextResponse.json(result);
  } catch (error) {
    logger.error('Failed to fetch maintenance history', error as Error, {
      context: 'maintenance-history-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch maintenance history' },
      { status: 500 }
    );
  }
}
