/**
 * Maintenance Status API
 * 
 * GET /api/maintenance/status
 * Returns current maintenance status for the tenant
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
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Get tenant ID from query params (for super admin) or user's tenant
    const { searchParams } = new URL(request.url);
    const requestedTenantId = searchParams.get('tenantId');
    
    let targetTenantId = user.tenantId;
    
    // Super admin can specify a different tenant
    if (requestedTenantId && user.hasPermission('super_admin:all')) {
      targetTenantId = requestedTenantId;
    }

    const maintenanceService = new MaintenanceService();
    const maintenanceInfo = await maintenanceService.getMaintenanceInfo(targetTenantId);
    
    return NextResponse.json(maintenanceInfo);
  } catch (error) {
    logger.error('Failed to fetch maintenance status', error as Error, {
      context: 'maintenance-status-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch maintenance status' },
      { status: 500 }
    );
  }
}
