import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip middleware for API routes, static files, and auth pages
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/auth/') ||
    pathname.startsWith('/setup/') ||
    pathname.startsWith('/debug/') ||
    pathname.includes('.') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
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
      // Add subdomain context to headers for API routes to handle
      const response = NextResponse.next();
      response.headers.set('x-subdomain', subdomain);
      
      // For now, just pass through - organization lookup will be done in API routes
      // This avoids Edge Runtime issues with Prisma
      return response;
    }

    // No subdomain, continue with normal routing
    return NextResponse.next();
  } catch (error) {
    logger.error('Middleware error:', error as Error);
    return NextResponse.next();
  }
}

function extractSubdomain(host: string): string | null {
  // Remove port if present
  const hostWithoutPort = host.split(':')[0];
  
  // Split by dots
  const parts = hostWithoutPort.split('.');
  
  // If we have at least 3 parts (subdomain.domain.tld) or 2 parts for localhost
  if (parts.length >= 3 || (parts.length === 2 && parts[1] === 'localhost')) {
    return parts[0];
  }
  
  return null;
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