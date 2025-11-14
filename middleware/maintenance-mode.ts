/**
 * Maintenance Mode Middleware
 * 
 * Checks for active maintenance mode and redirects users to maintenance page
 * unless they have bypass permissions
 */

import { NextRequest, NextResponse } from 'next/server';
import { MaintenanceService } from '@/lib/maintenance/maintenance-service';
import { logger } from '@/lib/logger';

export async function maintenanceModeMiddleware(request: NextRequest) {
  try {
    // Skip maintenance check for certain paths
    const skipPaths = [
      '/api/maintenance',
      '/api/auth',
      '/maintenance',
      '/_next',
      '/favicon.ico',
      '/api/health'
    ];

    const pathname = request.nextUrl.pathname;
    
    if (skipPaths.some(path => pathname.startsWith(path))) {
      return NextResponse.next();
    }

    // Get tenant ID from subdomain or headers
    const hostname = request.headers.get('host') || '';
    const tenantId = getTenantIdFromHostname(hostname);
    
    if (!tenantId) {
      return NextResponse.next();
    }

    const maintenanceService = new MaintenanceService();
    
    // Check if maintenance mode is active for this tenant
    const isMaintenanceMode = await maintenanceService.isMaintenanceMode(tenantId);
    
    if (!isMaintenanceMode) {
      return NextResponse.next();
    }

    // Get maintenance info
    const maintenanceInfo = await maintenanceService.getMaintenanceInfo(tenantId);
    
    if (!maintenanceInfo) {
      return NextResponse.next();
    }

    // Check if user can bypass maintenance
    const userIp = getClientIP(request);
    const userId = request.headers.get('x-user-id');
    
    if (userId) {
      const canBypass = await maintenanceService.canBypassMaintenance(
        tenantId,
        userId,
        userIp
      );
      
      if (canBypass) {
        logger.info('User bypassed maintenance mode', {
          context: 'maintenanceModeMiddleware',
          details: { userId, userIp, tenantId }
        });
        return NextResponse.next();
      }
    }

    // Check if IP is in allowed list
    if (maintenanceInfo.allowedIps.includes(userIp)) {
      logger.info('IP bypassed maintenance mode', {
        context: 'maintenanceModeMiddleware',
        details: { userIp, tenantId }
      });
      return NextResponse.next();
    }

    // Redirect to maintenance page
    const maintenanceUrl = new URL('/maintenance', request.url);
    maintenanceUrl.searchParams.set('message', maintenanceInfo.message);
    maintenanceUrl.searchParams.set('modeType', maintenanceInfo.modeType);
    
    if (maintenanceInfo.endTime) {
      maintenanceUrl.searchParams.set('endTime', maintenanceInfo.endTime.toISOString());
    }

    logger.info('Redirecting to maintenance page', {
      context: 'maintenanceModeMiddleware',
      details: { 
        tenantId,
        userIp,
        userId,
        modeType: maintenanceInfo.modeType
      }
    });

    return NextResponse.redirect(maintenanceUrl);
  } catch (error) {
    logger.error('Maintenance mode middleware error', error as Error, {
      context: 'maintenanceModeMiddleware',
      details: { pathname: request.nextUrl.pathname }
    });
    
    // On error, allow request to proceed to avoid breaking the app
    return NextResponse.next();
  }
}

/**
 * Extract tenant ID from hostname
 */
function getTenantIdFromHostname(hostname: string): string | null {
  try {
    // Handle subdomain format: tenant.localhost:3000
    if (hostname.includes('localhost')) {
      const parts = hostname.split('.');
      if (parts.length >= 2) {
        const tenantSlug = parts[0];
        // TODO: Look up tenant ID from slug in database
        // For now, return a placeholder
        return tenantSlug === 'localhost' ? null : tenantSlug;
      }
    }
    
    // Handle production domain format: tenant.yourapp.com
    const parts = hostname.split('.');
    if (parts.length >= 3) {
      const tenantSlug = parts[0];
      // TODO: Look up tenant ID from slug in database
      return tenantSlug;
    }
    
    return null;
  } catch (error) {
    logger.error('Failed to extract tenant ID from hostname', error as Error, {
      context: 'getTenantIdFromHostname',
      details: { hostname }
    });
    return null;
  }
}

/**
 * Get client IP address from request
 */
function getClientIP(request: NextRequest): string {
  // Check various headers for client IP
  const forwardedFor = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const cfConnectingIp = request.headers.get('cf-connecting-ip');
  
  if (forwardedFor) {
    // x-forwarded-for can contain multiple IPs, take the first one
    return forwardedFor.split(',')[0].trim();
  }
  
  if (realIp) {
    return realIp;
  }
  
  if (cfConnectingIp) {
    return cfConnectingIp;
  }
  
  // Fallback to connection remote address
  return request.ip || 'unknown';
}

/**
 * Enhanced middleware with tenant lookup
 */
export async function enhancedMaintenanceModeMiddleware(request: NextRequest) {
  try {
    // Skip maintenance check for certain paths
    const skipPaths = [
      '/api/maintenance',
      '/api/auth',
      '/maintenance',
      '/_next',
      '/favicon.ico',
      '/api/health'
    ];

    const pathname = request.nextUrl.pathname;
    
    if (skipPaths.some(path => pathname.startsWith(path))) {
      return NextResponse.next();
    }

    // Get tenant from database based on hostname
    const hostname = request.headers.get('host') || '';
    const tenant = await getTenantFromHostname(hostname);
    
    if (!tenant) {
      return NextResponse.next();
    }

    const maintenanceService = new MaintenanceService();
    
    // Check if maintenance mode is active for this tenant
    const isMaintenanceMode = await maintenanceService.isMaintenanceMode(tenant.id);
    
    if (!isMaintenanceMode) {
      return NextResponse.next();
    }

    // Get maintenance info
    const maintenanceInfo = await maintenanceService.getMaintenanceInfo(tenant.id);
    
    if (!maintenanceInfo) {
      return NextResponse.next();
    }

    // Check if user can bypass maintenance
    const userIp = getClientIP(request);
    const userId = request.headers.get('x-user-id');
    
    if (userId) {
      const canBypass = await maintenanceService.canBypassMaintenance(
        tenant.id,
        userId,
        userIp
      );
      
      if (canBypass) {
        return NextResponse.next();
      }
    }

    // Check if IP is in allowed list
    if (maintenanceInfo.allowedIps.includes(userIp)) {
      return NextResponse.next();
    }

    // Redirect to maintenance page
    const maintenanceUrl = new URL('/maintenance', request.url);
    maintenanceUrl.searchParams.set('message', maintenanceInfo.message);
    maintenanceUrl.searchParams.set('modeType', maintenanceInfo.modeType);
    maintenanceUrl.searchParams.set('tenantName', tenant.name);
    
    if (maintenanceInfo.endTime) {
      maintenanceUrl.searchParams.set('endTime', maintenanceInfo.endTime.toISOString());
    }

    return NextResponse.redirect(maintenanceUrl);
  } catch (error) {
    logger.error('Enhanced maintenance mode middleware error', error as Error, {
      context: 'enhancedMaintenanceModeMiddleware',
      details: { pathname: request.nextUrl.pathname }
    });
    
    return NextResponse.next();
  }
}

/**
 * Get tenant from hostname (requires database access)
 */
async function getTenantFromHostname(hostname: string): Promise<{ id: string; name: string; slug: string } | null> {
  try {
    // This would require importing PrismaClient
    // For now, return null to avoid circular dependencies
    // In a real implementation, you'd query the database here
    
    // Example implementation:
    // const { PrismaClient } = await import('@prisma/client');
    // const prisma = new PrismaClient();
    
    // const tenant = await prisma.tenant.findFirst({
    //   where: {
    //     OR: [
    //       { subdomain: hostname.split('.')[0] },
    //       { domain: hostname }
    //     ]
    //   },
    //   select: { id: true, name: true, slug: true }
    // });
    
    // return tenant;
    
    return null;
  } catch (error) {
    logger.error('Failed to get tenant from hostname', error as Error, {
      context: 'getTenantFromHostname',
      details: { hostname }
    });
    return null;
  }
}
