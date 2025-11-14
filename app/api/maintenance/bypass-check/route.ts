import { NextRequest, NextResponse } from 'next/server';
import { MaintenanceService } from '@/lib/maintenance/maintenance-service';
import { logger } from '@/lib/logger';

/**
 * API route to check if user can bypass maintenance mode
 * Used by middleware since Prisma can't run in Edge Runtime
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const userId = searchParams.get('userId');
    const userIp = searchParams.get('userIp');
    
    if (!tenantId) {
      return NextResponse.json(
        { error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    if (!userId && !userIp) {
      return NextResponse.json(
        { error: 'User ID or IP is required' },
        { status: 400 }
      );
    }

    const maintenanceService = new MaintenanceService();
    
    // Check if user can bypass maintenance
    const canBypass = await maintenanceService.canBypassMaintenance(
      tenantId,
      userId || '',
      userIp || ''
    );
    
    return NextResponse.json({
      canBypass
    });
    
  } catch (error) {
    logger.error('Failed to check maintenance bypass', error as Error, {
      context: 'maintenance-bypass-check-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to check maintenance bypass' },
      { status: 500 }
    );
  }
}
