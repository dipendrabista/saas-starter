/**
 * Enable Maintenance Mode API
 * 
 * POST /api/maintenance/enable
 * Enables maintenance mode for the current tenant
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

    const body = await request.json();
    const { modeType, message, allowedIps, allowedUsers, startTime, endTime, tenantId } = body;

    // Validate required fields
    if (!modeType || !message) {
      return NextResponse.json(
        { error: 'Mode type and message are required' },
        { status: 400 }
      );
    }

    // Determine target tenant ID
    let targetTenantId = user.tenantId;
    
    // Super admin can specify a different tenant
    if (tenantId && user.hasPermission('super_admin:all')) {
      targetTenantId = tenantId;
    }

    const maintenanceService = new MaintenanceService();
    
    const maintenance = await maintenanceService.enableMaintenanceMode(targetTenantId, {
      modeType,
      message,
      allowedIps: allowedIps || [],
      allowedUsers: allowedUsers || [],
      createdBy: user.id,
      startTime: startTime ? new Date(startTime) : undefined,
      endTime: endTime ? new Date(endTime) : undefined
    });

    logger.info('Maintenance mode enabled via API', {
      context: 'maintenance-enable-api',
      details: {
        maintenanceId: maintenance.id,
        tenantId: user.tenantId,
        modeType,
        enabledBy: user.id
      }
    });

    return NextResponse.json(maintenance);
  } catch (error) {
    logger.error('Failed to enable maintenance mode', error as Error, {
      context: 'maintenance-enable-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to enable maintenance mode' },
      { status: 500 }
    );
  }
}
