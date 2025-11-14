/**
 * Disable Maintenance Mode API
 * 
 * POST /api/maintenance/disable
 * Disables maintenance mode for the current tenant
 */

import { NextRequest, NextResponse } from 'next/server';
import { MaintenanceService } from '@/lib/maintenance/maintenance-service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user has maintenance permission
    if (!user.hasPermission('admin:maintenance')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    // Get tenant ID from request body (for super admin)
    const body = await request.json().catch(() => ({}));
    const { tenantId } = body;
    
    // Determine target tenant ID
    let targetTenantId = user.tenantId;
    
    // Super admin can specify a different tenant
    if (tenantId && user.hasPermission('super_admin:all')) {
      targetTenantId = tenantId;
    }

    const maintenanceService = new MaintenanceService();
    await maintenanceService.disableMaintenanceMode(targetTenantId, user.id);

    logger.info('Maintenance mode disabled via API', {
      context: 'maintenance-disable-api',
      details: {
        tenantId: targetTenantId,
        disabledBy: user.id
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('Failed to disable maintenance mode', error as Error, {
      context: 'maintenance-disable-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to disable maintenance mode' },
      { status: 500 }
    );
  }
}
