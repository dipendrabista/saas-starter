/**
 * Audit Middleware for Automatic Logging
 * 
 * Automatically logs API requests and responses for audit purposes
 */

import { NextRequest, NextResponse } from 'next/server';
import { audit, AuditContext } from './service';
import { AUDIT_EVENTS, AUDIT_SEVERITY, AUDIT_CATEGORIES } from './types';

interface AuditMiddlewareOptions {
  logRequests?: boolean;
  logResponses?: boolean;
  logErrors?: boolean;
  excludePaths?: string[];
  includePaths?: string[];
  sensitiveFields?: string[];
}

const defaultOptions: AuditMiddlewareOptions = {
  logRequests: true,
  logResponses: true,
  logErrors: true,
  excludePaths: ['/api/health', '/api/status', '/_next', '/favicon.ico'],
  includePaths: [],
  sensitiveFields: ['password', 'token', 'secret', 'key', 'authorization'],
};

export function createAuditMiddleware(options: AuditMiddlewareOptions = {}) {
  const config = { ...defaultOptions, ...options };

  return async function auditMiddleware(
    request: NextRequest,
    response: NextResponse,
    context?: any
  ): Promise<NextResponse> {
    try {
      const startTime = Date.now();
      const pathname = request.nextUrl.pathname;
      const method = request.method;

      // Skip excluded paths
      if (config.excludePaths?.some(path => pathname.startsWith(path))) {
        return response;
      }

      // Only include specified paths if configured
      if (config.includePaths?.length && !config.includePaths.some(path => pathname.startsWith(path))) {
        return response;
      }

      // Extract audit context from request
      const auditContext = extractAuditContext(request, context);

      // Log request
      if (config.logRequests) {
        await logRequest(auditContext, request, pathname, method);
      }

      // Log response
      if (config.logResponses) {
        const duration = Date.now() - startTime;
        await logResponse(auditContext, request, response, pathname, method, duration);
      }

      // Log errors
      if (config.logErrors && !response.ok) {
        await logError(auditContext, request, response, pathname, method);
      }

      return response;
    } catch (error) {
      console.error('❌ Audit middleware error:', error);
      return response;
    }
  };
}

/**
 * Extract audit context from request
 */
function extractAuditContext(request: NextRequest, context?: any): AuditContext {
  const authHeader = request.headers.get('authorization');
  const userAgent = request.headers.get('user-agent') || '';
  const xForwardedFor = request.headers.get('x-forwarded-for');
  const xRealIp = request.headers.get('x-real-ip');
  const ipAddress = xForwardedFor || xRealIp || 'unknown';

  // Extract user information from context or headers
  const userId = context?.user?.id || request.headers.get('x-user-id') || 'anonymous';
  const userEmail = context?.user?.email || request.headers.get('x-user-email') || 'anonymous@example.com';
  const userName = context?.user?.name || request.headers.get('x-user-name') || 'Anonymous User';
  const userRole = context?.user?.role || request.headers.get('x-user-role') || 'USER';
  const tenantId = context?.tenant?.id || request.headers.get('x-tenant-id');
  const projectId = context?.project?.id || request.headers.get('x-project-id');
  const organizationId = context?.organization?.id || request.headers.get('x-organization-id');
  const sessionId = request.headers.get('x-session-id');

  return {
    userId,
    userEmail,
    userName,
    userRole,
    tenantId,
    projectId,
    organizationId,
    ipAddress,
    userAgent,
    sessionId,
  };
}

/**
 * Log API request
 */
async function logRequest(
  context: AuditContext,
  request: NextRequest,
  pathname: string,
  method: string
): Promise<void> {
  try {
    const action = getActionFromPath(pathname, method);
    const resource = getResourceFromPath(pathname);
    const resourceId = getResourceIdFromPath(pathname);

    await audit.logEvent(context, {
      action,
      resource,
      resourceId,
      metadata: {
        method,
        pathname,
        query: Object.fromEntries(request.nextUrl.searchParams),
        severity: AUDIT_SEVERITY.LOW,
        category: AUDIT_CATEGORIES.DATA_ACCESS,
      },
    });
  } catch (error) {
    console.error('❌ Failed to log request:', error);
  }
}

/**
 * Log API response
 */
async function logResponse(
  context: AuditContext,
  request: NextRequest,
  response: NextResponse,
  pathname: string,
  method: string,
  duration: number
): Promise<void> {
  try {
    const action = getActionFromPath(pathname, method);
    const resource = getResourceFromPath(pathname);
    const resourceId = getResourceIdFromPath(pathname);

    await audit.logEvent(context, {
      action,
      resource,
      resourceId,
      metadata: {
        method,
        pathname,
        statusCode: response.status,
        duration,
        success: response.ok,
        severity: response.ok ? AUDIT_SEVERITY.LOW : AUDIT_SEVERITY.MEDIUM,
        category: AUDIT_CATEGORIES.DATA_ACCESS,
      },
    });
  } catch (error) {
    console.error('❌ Failed to log response:', error);
  }
}

/**
 * Log API error
 */
async function logError(
  context: AuditContext,
  request: NextRequest,
  response: NextResponse,
  pathname: string,
  method: string
): Promise<void> {
  try {
    const action = getActionFromPath(pathname, method);
    const resource = getResourceFromPath(pathname);
    const resourceId = getResourceIdFromPath(pathname);

    await audit.logEvent(context, {
      action,
      resource,
      resourceId,
      metadata: {
        method,
        pathname,
        statusCode: response.status,
        error: true,
        severity: getErrorSeverity(response.status),
        category: AUDIT_CATEGORIES.SECURITY,
      },
    });
  } catch (error) {
    console.error('❌ Failed to log error:', error);
  }
}

/**
 * Get action from path and method
 */
function getActionFromPath(pathname: string, method: string): string {
  const segments = pathname.split('/').filter(Boolean);
  
  if (segments.length < 2) return 'api.access';
  
  const resource = segments[1];
  const action = segments[2];
  
  switch (method) {
    case 'GET':
      return action ? `${resource}.${action}` : `${resource}.read`;
    case 'POST':
      return action ? `${resource}.${action}` : `${resource}.create`;
    case 'PUT':
    case 'PATCH':
      return action ? `${resource}.${action}` : `${resource}.update`;
    case 'DELETE':
      return action ? `${resource}.${action}` : `${resource}.delete`;
    default:
      return `${resource}.${method.toLowerCase()}`;
  }
}

/**
 * Get resource from path
 */
function getResourceFromPath(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  return segments[1] || 'api';
}

/**
 * Get resource ID from path
 */
function getResourceIdFromPath(pathname: string): string | undefined {
  const segments = pathname.split('/').filter(Boolean);
  // Look for UUID-like patterns or numeric IDs
  const idSegment = segments.find(segment => 
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(segment) ||
    /^\d+$/.test(segment)
  );
  return idSegment;
}

/**
 * Get error severity based on status code
 */
function getErrorSeverity(statusCode: number): string {
  if (statusCode >= 500) return AUDIT_SEVERITY.CRITICAL;
  if (statusCode >= 400) return AUDIT_SEVERITY.HIGH;
  if (statusCode >= 300) return AUDIT_SEVERITY.MEDIUM;
  return AUDIT_SEVERITY.LOW;
}

/**
 * Sanitize sensitive data
 */
export function sanitizeData(data: any, sensitiveFields: string[] = defaultOptions.sensitiveFields): any {
  if (!data || typeof data !== 'object') return data;
  
  const sanitized = { ...data };
  
  for (const field of sensitiveFields) {
    if (field in sanitized) {
      sanitized[field] = '[REDACTED]';
    }
  }
  
  return sanitized;
}

/**
 * Create audit context from request headers
 */
export function createAuditContextFromHeaders(request: NextRequest): AuditContext {
  return extractAuditContext(request);
}

/**
 * Audit decorator for API routes
 */
export function withAudit(
  handler: (req: NextRequest, context?: any) => Promise<NextResponse>,
  options?: AuditMiddlewareOptions
) {
  const auditMiddleware = createAuditMiddleware(options);
  
  return async (req: NextRequest, context?: any): Promise<NextResponse> => {
    const response = await handler(req, context);
    await auditMiddleware(req, response, context);
    return response;
  };
}
