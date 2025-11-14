import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { MaintenanceService } from '@/lib/maintenance/maintenance-service';
import { logger } from '@/lib/logger';
import { prisma } from '@/lib/db';

/**
 * API route to enable maintenance mode for all tenants
 * Requires super_admin:all permission
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check permission - only super admin can enable maintenance for all tenants
    if (!user.hasPermission('super_admin:all')) {
      return NextResponse.json(
        { error: 'Insufficient permissions. Only super admin can enable maintenance for all tenants.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { modeType, message, allowedIps, allowedUsers } = body;

    // Validate required fields
    if (!modeType || !message) {
      return NextResponse.json(
        { error: 'Mode type and message are required' },
        { status: 400 }
      );
    }

    // Get all active tenants
    const tenants = await prisma.tenant.findMany({
      where: { isActive: true },
      select: { id: true, name: true, subdomain: true }
    });

    if (tenants.length === 0) {
      return NextResponse.json(
        { error: 'No active tenants found' },
        { status: 404 }
      );
    }

    const maintenanceService = new MaintenanceService();
    const results = [];

    // Enable maintenance mode for each tenant
    for (const tenant of tenants) {
      try {
        // Disable any existing maintenance mode for this tenant
        await maintenanceService.disableMaintenanceMode(tenant.id, user.id);

        // Enable new maintenance mode
        const maintenance = await maintenanceService.enableMaintenanceMode(tenant.id, {
          modeType,
          message,
          allowedIps: allowedIps || [],
          allowedUsers: allowedUsers || [],
          createdBy: user.id
        });

        results.push({
          tenantId: tenant.id,
          tenantName: tenant.name,
          subdomain: tenant.subdomain,
          success: true,
          maintenanceId: maintenance.id
        });

        logger.info('Maintenance mode enabled for tenant', {
          context: 'maintenance-enable-all-api',
          details: {
            tenantId: tenant.id,
            tenantName: tenant.name,
            subdomain: tenant.subdomain,
            modeType,
            message
          }
        });
      } catch (error) {
        logger.error('Failed to enable maintenance for tenant', error as Error, {
          context: 'maintenance-enable-all-api',
          details: {
            tenantId: tenant.id,
            tenantName: tenant.name,
            subdomain: tenant.subdomain
          }
        });

        results.push({
          tenantId: tenant.id,
          tenantName: tenant.name,
          subdomain: tenant.subdomain,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failureCount = results.filter(r => !r.success).length;

    // Log the overall action
    logger.info('Maintenance mode enabled for all tenants', {
      context: 'maintenance-enable-all-api',
      details: {
        userId: user.id,
        userEmail: user.email,
        totalTenants: tenants.length,
        successCount,
        failureCount,
        modeType,
        message,
        allowedUsersCount: allowedUsers?.length || 0,
        allowedIpsCount: allowedIps?.length || 0
      }
    });

    return NextResponse.json({
      success: true,
      message: `Maintenance mode enabled for ${successCount} out of ${tenants.length} tenants`,
      results,
      summary: {
        totalTenants: tenants.length,
        successCount,
        failureCount
      }
    });

  } catch (error) {
    logger.error('Failed to enable maintenance mode for all tenants', error as Error, {
      context: 'maintenance-enable-all-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to enable maintenance mode for all tenants' },
      { status: 500 }
    );
  }
}
