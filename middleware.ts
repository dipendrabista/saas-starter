import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { getTenantIdFromSubdomain, getTenantIdFromSubdomainDev } from '@/lib/maintenance/tenant-mapping';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip middleware for API routes, static files, and specific auth endpoints
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/setup/') ||
    pathname.startsWith('/debug/') ||
    pathname.includes('.') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  // Allow specific auth endpoints that are needed for maintenance bypass
  const allowedAuthPaths = [
    '/auth/callback', // OAuth callback
    '/auth/verify-email', // Email verification
    '/auth/reset-password' // Password reset
  ];
  
  if (pathname.startsWith('/auth/') && !allowedAuthPaths.includes(pathname)) {
    // Block login pages during maintenance, but allow specific auth endpoints
    // This will be handled by the maintenance mode check below
  }

  try {
    // Get the host from the request
    const host = request.headers.get('host') || '';
    
    // Extract subdomain from host
    // Examples:
    // - client1.yourapp.com -> subdomain: client1
    // - org1.localhost:3000 -> subdomain: org1
    // - yourapp.com -> no subdomain
    const subdomain = extractSubdomain(host);
    
    if (subdomain) {
      console.log(`[MAINTENANCE DEBUG] Subdomain detected: ${subdomain}, path: ${pathname}`);
      // Check maintenance mode for this tenant
      const maintenanceResponse = await checkMaintenanceMode(request, subdomain);
      if (maintenanceResponse) {
        console.log(`[MAINTENANCE DEBUG] Maintenance response returned for ${subdomain}`);
        return maintenanceResponse;
      }
      
      // Add subdomain context to headers for API routes to handle
      const response = NextResponse.next();
      response.headers.set('x-subdomain', subdomain);
      
      // For now, just pass through - organization lookup will be done in API routes
      // This avoids Edge Runtime issues with Prisma
      return response;
    }

    // No subdomain - check if this is main domain and if any tenant has maintenance mode
    // This handles cases where super admin accesses localhost:3000 and manages maintenance
    const isMainDomain = host === 'localhost:3000' || host === '127.0.0.1:3000';
    if (isMainDomain) {
      // Check if any tenant has active maintenance mode
      const maintenanceResponse = await checkMaintenanceModeForMainDomain(request);
      if (maintenanceResponse) {
        return maintenanceResponse;
      }
    }

    // Continue with normal routing
    return NextResponse.next();
  } catch (error) {
    logger.error('Middleware error:', error as Error);
    return NextResponse.next();
  }
}

function extractSubdomain(host: string): string | null {
  // Remove port if present
  const hostWithoutPort = host.split(':')[0];
  
  if (!hostWithoutPort) {
    return null;
  }
  
  // Split by dots
  const parts = hostWithoutPort.split('.');
  
  // If we have at least 3 parts (subdomain.domain.tld) or 2 parts for localhost
  if (parts.length >= 3 || (parts.length === 2 && parts[1] === 'localhost')) {
    return parts[0] || null;
  }
  
  return null;
}

/**
 * Check maintenance mode for main domain (localhost:3000)
 * This is used when super admin accesses the main domain and manages maintenance
 */
async function checkMaintenanceModeForMainDomain(request: NextRequest): Promise<NextResponse | null> {
  try {
    // Skip maintenance check for maintenance page itself
    if (request.nextUrl.pathname === '/maintenance') {
      return null;
    }

    // Skip maintenance check for admin pages (super admin should be able to access admin panel)
    if (request.nextUrl.pathname.startsWith('/admin/') || 
        request.nextUrl.pathname.startsWith('/super-admin/')) {
      return null;
    }

    // Skip maintenance check for API routes
    if (request.nextUrl.pathname.startsWith('/api/')) {
      return null;
    }

    // For main domain, we don't enforce maintenance mode
    // Super admin should be able to access the main domain to manage maintenance
    // This function is here for future use if needed
    return null;
  } catch (error) {
    logger.error('Maintenance mode check for main domain error', error as Error, {
      context: 'checkMaintenanceModeForMainDomain',
      details: { pathname: request.nextUrl.pathname }
    });
    
    return null;
  }
}

/**
 * Check maintenance mode for a tenant
 */
async function checkMaintenanceMode(request: NextRequest, subdomain: string): Promise<NextResponse | null> {
  try {
    console.log(`[MAINTENANCE DEBUG] Checking maintenance for subdomain: ${subdomain}, path: ${request.nextUrl.pathname}`);
    
    // Skip maintenance check for maintenance page itself
    if (request.nextUrl.pathname === '/maintenance') {
      console.log(`[MAINTENANCE DEBUG] Skipping maintenance check for maintenance page`);
      return null;
    }

    // Skip maintenance check for admin pages (admin users should be able to access admin panel)
    if (request.nextUrl.pathname.startsWith('/admin/') || 
        request.nextUrl.pathname.startsWith('/super-admin/')) {
      console.log(`[MAINTENANCE DEBUG] Skipping maintenance check for admin page: ${request.nextUrl.pathname}`);
      return null;
    }

    // Allow specific auth endpoints that are needed for maintenance bypass
    const allowedAuthPaths = [
      '/auth/callback', // OAuth callback
      '/auth/verify-email', // Email verification
      '/auth/reset-password' // Password reset
    ];
    
    // Block login pages during maintenance, but allow specific auth endpoints
    if (request.nextUrl.pathname.startsWith('/auth/') && !allowedAuthPaths.includes(request.nextUrl.pathname)) {
      // This will be handled by the maintenance check below
    }

    // Get tenant ID from subdomain
    let tenantId: string | null;
    
    // In development, use hardcoded mapping for better performance
    if (process.env.NODE_ENV === 'development') {
      tenantId = getTenantIdFromSubdomainDev(subdomain);
    } else {
      // In production, use database lookup with caching
      tenantId = await getTenantIdFromSubdomain(subdomain);
    }
    
    console.log(`[MAINTENANCE DEBUG] Tenant ID for ${subdomain}: ${tenantId}`);
    
    if (!tenantId) {
      console.log(`[MAINTENANCE DEBUG] No tenant ID found for subdomain: ${subdomain}`);
      return null;
    }

    // Check maintenance mode via API route (since Prisma can't run in Edge Runtime)
    const maintenanceCheckUrl = new URL('/api/maintenance/check', request.url);
    maintenanceCheckUrl.searchParams.set('tenantId', tenantId);
    
    try {
      const maintenanceResponse = await fetch(maintenanceCheckUrl.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!maintenanceResponse.ok) {
        console.log(`[MAINTENANCE DEBUG] Maintenance check API failed for ${subdomain}`);
        return null;
      }
      
      const maintenanceData = await maintenanceResponse.json();
      console.log(`[MAINTENANCE DEBUG] Maintenance data for ${subdomain}:`, maintenanceData);
      
      if (!maintenanceData.isActive) {
        console.log(`[MAINTENANCE DEBUG] No maintenance mode active for ${subdomain}`);
        return null;
      }
      
      const maintenanceInfo = maintenanceData.maintenanceInfo;
      if (!maintenanceInfo) {
        console.log(`[MAINTENANCE DEBUG] No maintenance info found for ${subdomain}`);
        return null;
      }

      // Check if user can bypass maintenance
      const userIp = getClientIP(request);
      const userId = await getUserIdFromRequest(request);
      console.log(`[MAINTENANCE DEBUG] User IP: ${userIp}, User ID: ${userId}`);
      
      // Check bypass via API route
      if (userId) {
        const bypassCheckUrl = new URL('/api/maintenance/bypass-check', request.url);
        bypassCheckUrl.searchParams.set('tenantId', tenantId);
        bypassCheckUrl.searchParams.set('userId', userId);
        bypassCheckUrl.searchParams.set('userIp', userIp);
        
        const bypassResponse = await fetch(bypassCheckUrl.toString(), {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (bypassResponse.ok) {
          const bypassData = await bypassResponse.json();
          console.log(`[MAINTENANCE DEBUG] Can bypass maintenance: ${bypassData.canBypass}`);
          
          if (bypassData.canBypass) {
            console.log(`[MAINTENANCE DEBUG] User bypassed maintenance mode`);
            logger.info('User bypassed maintenance mode', {
              context: 'checkMaintenanceMode',
              details: { userId, userIp, tenantId }
            });
            return null;
          }
        }
      }

    // Check if IP is in allowed list
    if (maintenanceInfo.allowedIps.includes(userIp)) {
      console.log(`[MAINTENANCE DEBUG] IP ${userIp} is in allowed list`);
      logger.info('IP bypassed maintenance mode', {
        context: 'checkMaintenanceMode',
        details: { userIp, tenantId }
      });
      return null;
    }

    // Redirect to maintenance page
    console.log(`[MAINTENANCE DEBUG] Redirecting to maintenance page for ${subdomain}`);
    const maintenanceUrl = new URL('/maintenance', request.url);
    maintenanceUrl.searchParams.set('message', maintenanceInfo.message);
    maintenanceUrl.searchParams.set('modeType', maintenanceInfo.modeType);
    
    if (maintenanceInfo.endTime) {
      maintenanceUrl.searchParams.set('endTime', maintenanceInfo.endTime.toISOString());
    }

    logger.info('Redirecting to maintenance page', {
      context: 'checkMaintenanceMode',
      details: { 
        tenantId,
        userIp,
        userId,
        modeType: maintenanceInfo.modeType
      }
    });

      return NextResponse.redirect(maintenanceUrl);
      
    } catch (error) {
      console.log(`[MAINTENANCE DEBUG] Error checking maintenance for ${subdomain}:`, error);
      logger.error('Maintenance mode check error', error as Error, {
        context: 'checkMaintenanceMode',
        details: { subdomain, pathname: request.nextUrl.pathname }
      });
      
      // On error, allow request to proceed to avoid breaking the app
      return null;
    }
  } catch (error) {
    logger.error('Maintenance mode check error', error as Error, {
      context: 'checkMaintenanceMode',
      details: { subdomain, pathname: request.nextUrl.pathname }
    });
    
    // On error, allow request to proceed to avoid breaking the app
    return null;
  }
}


/**
 * Get user ID from request (from cookies or headers)
 */
async function getUserIdFromRequest(request: NextRequest): Promise<string | null> {
  try {
    // Try to get user ID from cookies (set by the auth system)
    const userIdCookie = request.cookies.get('user_id');
    if (userIdCookie) {
      return userIdCookie.value;
    }
    
    // Try to get user ID from custom header (set by client-side code)
    const userIdHeader = request.headers.get('x-user-id');
    if (userIdHeader) {
      return userIdHeader;
    }
    
    // Try to get user email from cookies (for bypass checking)
    const userEmailCookie = request.cookies.get('user_email');
    if (userEmailCookie) {
      return userEmailCookie.value;
    }
    
    return null;
  } catch (error) {
    logger.error('Failed to get user ID from request', error as Error, {
      context: 'getUserIdFromRequest'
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
    return forwardedFor.split(',')[0]?.trim() || '127.0.0.1';
  }
  
  if (realIp) {
    return realIp;
  }
  
  if (cfConnectingIp) {
    return cfConnectingIp;
  }
  
  // Fallback to connection remote address
  return request.ip || '127.0.0.1';
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};