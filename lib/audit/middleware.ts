/**
 * Audit Middleware
 * 
 * Automatically logs API requests and responses
 */

import { NextRequest, NextResponse } from 'next/server';
import { audit } from './index';
import { shouldLogPath } from './config';

export async function auditMiddleware(
    request: NextRequest,
  handler: () => Promise<NextResponse>
  ): Promise<NextResponse> {
      const startTime = Date.now();
  const path = request.nextUrl.pathname;

  // Skip audit logging for excluded paths
  if (!shouldLogPath(path)) {
    return handler();
  }

  // Get user from session/token
  const userId = request.headers.get('x-user-id') || 'anonymous';
  const userName = request.headers.get('x-user-name') || 'Anonymous User';
  const userEmail = request.headers.get('x-user-email') || undefined;
  const userRole = request.headers.get('x-user-role') || undefined;
  const tenantId = request.headers.get('x-tenant-id') || undefined;

  const context = {
    userId,
    userName,
    userEmail,
    userRole,
    ipAddress: request.headers.get('x-forwarded-for') || request.ip || '127.0.0.1',
    userAgent: request.headers.get('user-agent') || 'Unknown',
    sessionId: request.headers.get('x-session-id') || undefined,
    tenantId,
  };

  try {
    // Execute handler
    const response = await handler();
    const duration = Date.now() - startTime;

    // Log successful request
    if (response.ok) {
      await audit.logSystem(context, 'api.request', {
        method: request.method,
        path,
        statusCode: response.status,
        duration: `${duration}ms`,
      });
    } else {
      // Log failed request
      await audit.logError(context, 'api.error', new Error(`API Error: ${response.status}`), {
        method: request.method,
        path,
        statusCode: response.status,
        duration: `${duration}ms`,
      });
    }

    return response;
  } catch (error) {
    const duration = Date.now() - startTime;

    // Log exception
    await audit.logError(context, 'api.exception', error as Error, {
      method: request.method,
      path,
      duration: `${duration}ms`,
    });

    throw error;
  }
}

/**
 * Audit helper for API routes
 */
export function withAudit(
  handler: (request: NextRequest) => Promise<NextResponse>
) {
  return async (request: NextRequest) => {
    return auditMiddleware(request, () => handler(request));
  };
}
