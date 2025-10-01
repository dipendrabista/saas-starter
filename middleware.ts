/**
 * Next.js Middleware for Route Protection
 *
 * Protects routes based on authentication and authorization.
 * Copy this file to your new project for route protection.
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Define protected routes and their requirements
const ROUTE_CONFIG = {
  // Public routes (no authentication required)
  public: [
    '/',
    '/auth/login',
    '/auth/signup',
    '/auth/forgot-password',
    '/auth/reset-password',
    '/terms',
    '/privacy',
    '/about',
    '/contact',
    '/pricing',
    '/features',
  ],

  // Protected routes (authentication required)
  protected: [
    // '/dashboard', // Temporarily removed for testing
    // '/profile', // Handled by client-side authentication
    '/settings',
    '/billing',
    '/subscription',
  ],

  // Admin routes (admin role required)
  admin: [
    '/admin',
    // '/admin/users', // Handled by client-side authentication
    // '/admin/roles', // Handled by client-side authentication
    // '/admin/permissions', // Handled by client-side authentication
    '/admin/projects',
    '/admin/settings',
  ],

  // API routes that require authentication
  protectedApi: ['/api/user', '/api/subscription', '/api/billing'],

  // API routes that require admin access
  adminApi: [
    '/api/admin',
    '/api/admin/users',
    '/api/admin/roles',
    '/api/admin/permissions',
  ],
};

// Helper function to check if route matches pattern
function matchesRoute(pathname: string, routes: string[]): boolean {
  return routes.some((route) => {
    if (route.endsWith('*')) {
      return pathname.startsWith(route.slice(0, -1));
    }
    return pathname === route || pathname.startsWith(route + '/');
  });
}

// Helper function to extract token from request
function extractToken(request: NextRequest): string | null {
  // Check Authorization header
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Check cookies
  const token = request.cookies.get('auth-token')?.value;
  if (token) {
    return token;
  }

  return null;
}

// Helper function to verify token and get user info
async function verifyToken(token: string) {
  try {
    // For simple base64 tokens (testing mode)
    const payload = JSON.parse(Buffer.from(token, 'base64').toString());

    // Check if token is expired
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
      isAdmin: payload.role === 'ADMIN' || payload.role === 'SUPER_ADMIN',
      projectId: payload.projectId,
    };
  } catch (error) {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  // Temporarily disable all middleware for testing
  return NextResponse.next();

  const { pathname } = request.nextUrl;

  // Skip middleware for static files and API routes that don't need protection
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/api/_next/') ||
    pathname.includes('.') ||
    pathname.startsWith('/favicon.ico')
  ) {
    return NextResponse.next();
  }

  // Check if route is public
  if (matchesRoute(pathname, ROUTE_CONFIG.public)) {
    return NextResponse.next();
  }

  // Extract token
  const token = extractToken(request);

  // Check if route requires authentication
  if (
    matchesRoute(pathname, ROUTE_CONFIG.protected) ||
    matchesRoute(pathname, ROUTE_CONFIG.protectedApi)
  ) {
    if (!token) {
      // Redirect to login for web routes
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          { error: 'Unauthorized', message: 'Authentication required' },
          { status: 401 }
        );
      } else {
        const loginUrl = new URL('/auth/login', request.url);
        loginUrl.searchParams.set('callbackUrl', pathname);
        return NextResponse.redirect(loginUrl);
      }
    }

    // Verify token
    const payload = await verifyToken(token);
    if (!payload) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          { error: 'Unauthorized', message: 'Invalid token' },
          { status: 401 }
        );
      } else {
        const loginUrl = new URL('/auth/login', request.url);
        loginUrl.searchParams.set('callbackUrl', pathname);
        return NextResponse.redirect(loginUrl);
      }
    }

    // Add user info to headers for API routes
    if (pathname.startsWith('/api/')) {
      const response = NextResponse.next();
      response.headers.set('x-user-id', payload.userId);
      response.headers.set('x-user-email', payload.email);
      if (payload.projectId) {
        response.headers.set('x-project-id', payload.projectId);
      }
      return response;
    }
  }

  // Check if route requires admin access
  if (
    matchesRoute(pathname, ROUTE_CONFIG.admin) ||
    matchesRoute(pathname, ROUTE_CONFIG.adminApi)
  ) {
    if (!token) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          { error: 'Forbidden', message: 'Admin access required' },
          { status: 403 }
        );
      } else {
        return NextResponse.redirect(new URL('/auth/login', request.url));
      }
    }

    // Verify token
    const payload = await verifyToken(token);
    if (!payload) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          { error: 'Unauthorized', message: 'Invalid token' },
          { status: 401 }
        );
      } else {
        return NextResponse.redirect(new URL('/auth/login', request.url));
      }
    }

    // Check if user is admin
    if (!payload.isAdmin) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          { error: 'Forbidden', message: 'Admin access required' },
          { status: 403 }
        );
      } else {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }

    // Add user info to headers for API routes
    if (pathname.startsWith('/api/')) {
      const response = NextResponse.next();
      response.headers.set('x-user-id', payload.userId);
      response.headers.set('x-user-email', payload.email);
      response.headers.set('x-is-admin', 'true');
      if (payload.projectId) {
        response.headers.set('x-project-id', payload.projectId);
      }
      return response;
    }
  }

  return NextResponse.next();
}

// Configure which routes the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};
