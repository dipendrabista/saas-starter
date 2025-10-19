/**
 * Audit Utilities
 *
 * Helper functions for common audit operations
 */

import { AuditContext, AuditEventData } from './types';
import { auditConfig, isSensitiveField } from './config';
import { logger } from '@/lib/logger';

/**
 * Sanitize data by redacting sensitive fields
 */
export function sanitizeData(data: unknown): unknown {
  if (!data || typeof data !== 'object') {
    return data;
  }

  const sanitized = Array.isArray(data) ? [] : {};

  for (const [key, value] of Object.entries(data)) {
    if (isSensitiveField(key)) {
      (sanitized as any)[key] = '[REDACTED]';
    } else if (value && typeof value === 'object') {
      (sanitized as any)[key] = sanitizeData(value);
    } else {
      (sanitized as any)[key] = value;
    }
  }

  return sanitized;
}

/**
 * Extract user information from request headers
 */
export function extractUserFromHeaders(
  request: Request
): Partial<AuditContext> {
  const headers = request.headers;

  return {
    userId: headers.get('x-user-id') || 'anonymous',
    userEmail: headers.get('x-user-email') || 'anonymous@example.com',
    userName: headers.get('x-user-name') || 'Anonymous User',
    userRole: headers.get('x-user-role') || 'member',
    tenantId: headers.get('x-tenant-id') || undefined,
    projectId: headers.get('x-project-id') || undefined,
    organizationId: headers.get('x-organization-id') || undefined,
    ipAddress:
      headers.get('x-forwarded-for') || headers.get('x-real-ip') || 'unknown',
    userAgent: headers.get('user-agent') || 'unknown',
    sessionId: headers.get('x-session-id') || undefined,
  };
}

/**
 * Create audit context from request
 */
export function createAuditContextFromRequest(
  request: Request,
  user?: any
): AuditContext {
  const headerInfo = extractUserFromHeaders(request);

  return {
    userId: user?.id || headerInfo.userId || 'anonymous',
    userEmail: user?.email || headerInfo.userEmail || 'anonymous@example.com',
    userName: user?.name || headerInfo.userName || 'Anonymous User',
    userRole: user?.role || headerInfo.userRole || 'member',
    tenantId: user?.tenantId || headerInfo.tenantId,
    projectId: user?.projectId || headerInfo.projectId,
    organizationId: user?.organizationId || headerInfo.organizationId,
    ipAddress: headerInfo.ipAddress || 'unknown',
    userAgent: headerInfo.userAgent || 'unknown',
    sessionId: headerInfo.sessionId,
  };
}

/**
 * Generate event description from audit data
 */
export function generateEventDescription(
  eventData: AuditEventData,
  actor: string
): string {
  const { action, resource, target } = eventData;

  let description = `${actor} performed ${action}`;

  if (resource) {
    description += ` on ${resource}`;
  }

  if (target?.name) {
    description += ` (${target.name})`;
  }

  return description;
}

/**
 * Determine CRUD operation from action
 */
export function getCrudOperation(action: string): 'c' | 'r' | 'u' | 'd' {
  const actionLower = action.toLowerCase();

  if (
    actionLower.includes('create') ||
    actionLower.includes('add') ||
    actionLower.includes('new')
  ) {
    return 'c';
  }

  if (
    actionLower.includes('update') ||
    actionLower.includes('modify') ||
    actionLower.includes('edit')
  ) {
    return 'u';
  }

  if (
    actionLower.includes('delete') ||
    actionLower.includes('remove') ||
    actionLower.includes('destroy')
  ) {
    return 'd';
  }

  return 'r';
}

/**
 * Get severity level from action
 */
export function getSeverityFromAction(
  action: string
): 'low' | 'medium' | 'high' | 'critical' {
  const actionLower = action.toLowerCase();

  if (
    actionLower.includes('delete') ||
    actionLower.includes('destroy') ||
    actionLower.includes('critical')
  ) {
    return 'critical';
  }

  if (
    actionLower.includes('failed') ||
    actionLower.includes('error') ||
    actionLower.includes('security')
  ) {
    return 'high';
  }

  if (
    actionLower.includes('update') ||
    actionLower.includes('modify') ||
    actionLower.includes('change')
  ) {
    return 'medium';
  }

  return 'low';
}

/**
 * Get category from resource and action
 */
export function getCategoryFromResource(
  resource: string,
  action: string
): string {
  const resourceLower = resource.toLowerCase();
  const actionLower = action.toLowerCase();

  if (
    resourceLower.includes('auth') ||
    actionLower.includes('login') ||
    actionLower.includes('logout')
  ) {
    return 'authentication';
  }

  if (
    resourceLower.includes('user') ||
    resourceLower.includes('role') ||
    resourceLower.includes('permission')
  ) {
    return 'authorization';
  }

  if (
    resourceLower.includes('file') ||
    actionLower.includes('upload') ||
    actionLower.includes('download')
  ) {
    return 'data_access';
  }

  if (
    actionLower.includes('create') ||
    actionLower.includes('update') ||
    actionLower.includes('delete')
  ) {
    return 'data_modification';
  }

  if (resourceLower.includes('system') || resourceLower.includes('config')) {
    return 'system_administration';
  }

  if (resourceLower.includes('billing') || resourceLower.includes('payment')) {
    return 'billing';
  }

  if (actionLower.includes('security') || actionLower.includes('alert')) {
    return 'security';
  }

  return 'compliance';
}

/**
 * Format timestamp for audit logs
 */
export function formatAuditTimestamp(date: Date = new Date()): string {
  return date.toISOString();
}

/**
 * Generate unique event ID
 */
export function generateEventId(): string {
  return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Validate audit event data
 */
export function validateAuditEvent(eventData: AuditEventData): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!eventData.action) {
    errors.push('Action is required');
  }

  if (!eventData.resource) {
    errors.push('Resource is required');
  }

  if (eventData.action && eventData.action.length > 100) {
    errors.push('Action must be less than 100 characters');
  }

  if (eventData.resource && eventData.resource.length > 100) {
    errors.push('Resource must be less than 100 characters');
  }

  if (eventData.resourceId && eventData.resourceId.length > 100) {
    errors.push('Resource ID must be less than 100 characters');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Create audit event data with defaults
 */
export function createAuditEventData(
  action: string,
  resource: string,
  options: Partial<AuditEventData> = {}
): AuditEventData {
  return {
    action,
    resource,
    resourceId: options.resourceId,
    target: options.target,
    metadata: {
      ...options.metadata,
      severity: options.severity || getSeverityFromAction(action),
      category: options.category || getCategoryFromResource(resource, action),
    },
    severity: options.severity || getSeverityFromAction(action),
    category: options.category || getCategoryFromResource(resource, action),
  };
}

/**
 * Batch audit events for efficient processing
 */
export class AuditEventBatch {
  private events: Array<{
    context: AuditContext;
    eventData: AuditEventData;
    metadata?: unknown;
  }> = [];
  private maxSize: number;
  private flushCallback: (events: typeof this.events) => Promise<void>;

  constructor(
    maxSize: number = auditConfig.logging.batchSize,
    flushCallback: (events: typeof this.events) => Promise<void>
  ) {
    this.maxSize = maxSize;
    this.flushCallback = flushCallback;
  }

  add(context: AuditContext, eventData: AuditEventData, metadata?: any): void {
    this.events.push({ context, eventData, metadata });

    if (this.events.length >= this.maxSize) {
      this.flush();
    }
  }

  async flush(): Promise<void> {
    if (this.events.length === 0) {
      return;
    }

    const eventsToFlush = [...this.events];
    this.events = [];

    try {
      await this.flushCallback(eventsToFlush);
    } catch (error) {
      logger.error('Failed to flush audit events:', error as Error);
      // Re-add events to retry later
      this.events.unshift(...eventsToFlush);
    }
  }

  get size(): number {
    return this.events.length;
  }

  get isEmpty(): boolean {
    return this.events.length === 0;
  }
}

/**
 * Rate limiter for audit events
 */
export class AuditRateLimiter {
  private events: Map<string, number[]> = new Map();
  private maxEvents: number;
  private timeWindow: number;

  constructor(maxEvents: number = 100, timeWindowMs: number = 60000) {
    this.maxEvents = maxEvents;
    this.timeWindow = timeWindowMs;
  }

  isAllowed(key: string): boolean {
    const now = Date.now();
    const events = this.events.get(key) || [];

    // Remove old events outside the time window
    const recentEvents = events.filter(
      (timestamp) => now - timestamp < this.timeWindow
    );

    if (recentEvents.length >= this.maxEvents) {
      return false;
    }

    // Add current event
    recentEvents.push(now);
    this.events.set(key, recentEvents);

    return true;
  }

  reset(key: string): void {
    this.events.delete(key);
  }

  resetAll(): void {
    this.events.clear();
  }
}
