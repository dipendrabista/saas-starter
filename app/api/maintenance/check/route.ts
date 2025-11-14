import { NextRequest, NextResponse } from 'next/server';
import { MaintenanceService } from '@/lib/maintenance/maintenance-service';
import { logger } from '@/lib/logger';

/**
 * API route to check maintenance mode status
 * Used by middleware since Prisma can't run in Edge Runtime
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    
    if (!tenantId) {
      return NextResponse.json(
        { error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    const maintenanceService = new MaintenanceService();
    
    // Check if maintenance mode is active
    const isActive = await maintenanceService.isMaintenanceMode(tenantId);
    
    if (!isActive) {
      return NextResponse.json({
        isActive: false,
        maintenanceInfo: null
      });
    }

    // Get maintenance info
    const maintenanceInfo = await maintenanceService.getMaintenanceInfo(tenantId);
    
    return NextResponse.json({
      isActive: true,
      maintenanceInfo
    });
    
  } catch (error) {
    logger.error('Failed to check maintenance mode', error as Error, {
      context: 'maintenance-check-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to check maintenance mode' },
      { status: 500 }
    );
  }
}
