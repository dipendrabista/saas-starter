/**
 * Schedule Maintenance API
 * 
 * POST /api/maintenance/schedule
 * Schedules maintenance mode for future activation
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

    // Check if user has maintenance schedule permission
    if (!user.hasPermission('admin:maintenance_schedule')) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { startTime, endTime, message, modeType, allowedIps, allowedUsers, tenantId } = body;

    // Validate required fields
    if (!startTime || !endTime || !message) {
      return NextResponse.json(
        { error: 'Start time, end time, and message are required' },
        { status: 400 }
      );
    }

    // Determine target tenant ID
    let targetTenantId = user.tenantId;
    
    // Super admin can specify a different tenant
    if (tenantId && user.hasPermission('super_admin:all')) {
      targetTenantId = tenantId;
    }

    // Validate dates
    const start = new Date(startTime);
    const end = new Date(endTime);
    const now = new Date();

    if (start <= now) {
      return NextResponse.json(
        { error: 'Start time must be in the future' },
        { status: 400 }
      );
    }

    if (end <= start) {
      return NextResponse.json(
        { error: 'End time must be after start time' },
        { status: 400 }
      );
    }

    const maintenanceService = new MaintenanceService();
    
    const maintenance = await maintenanceService.scheduleMaintenance(targetTenantId, {
      modeType: modeType || 'scheduled',
      startTime: start,
      endTime: end,
      message,
      allowedIps: allowedIps || [],
      allowedUsers: allowedUsers || [],
      createdBy: user.id
    });

    logger.info('Maintenance scheduled via API', {
      context: 'maintenance-schedule-api',
      details: {
        maintenanceId: maintenance.id,
        tenantId: targetTenantId,
        startTime,
        endTime,
        scheduledBy: user.id
      }
    });

    return NextResponse.json(maintenance);
  } catch (error) {
    logger.error('Failed to schedule maintenance', error as Error, {
      context: 'maintenance-schedule-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to schedule maintenance' },
      { status: 500 }
    );
  }
}
