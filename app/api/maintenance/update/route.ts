import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { MaintenanceService } from '@/lib/maintenance/maintenance-service';
import { logger } from '@/lib/logger';

/**
 * API route to update existing maintenance mode
 * Requires admin:maintenance permission
 */
export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check permission
    if (!user.hasPermission('admin:maintenance')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { modeType, message, allowedIps, allowedUsers, tenantId } = body;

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
    
    // Update maintenance mode
    const updatedMaintenance = await maintenanceService.updateMaintenanceMode(targetTenantId, {
      modeType,
      message,
      allowedIps: allowedIps || [],
      allowedUsers: allowedUsers || []
    });

    // Log the action
    logger.info('Maintenance mode updated', {
      context: 'maintenance-update-api',
      details: {
        userId: user.id,
        userEmail: user.email,
        tenantId: targetTenantId,
        modeType,
        message,
        allowedUsersCount: allowedUsers?.length || 0,
        allowedIpsCount: allowedIps?.length || 0
      }
    });

    return NextResponse.json({
      success: true,
      maintenance: updatedMaintenance,
      message: 'Maintenance mode updated successfully'
    });

  } catch (error) {
    logger.error('Failed to update maintenance mode', error as Error, {
      context: 'maintenance-update-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to update maintenance mode' },
      { status: 500 }
    );
  }
}
