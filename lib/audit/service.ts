/**
 * Comprehensive Audit Service using Retraced
 *
 * Provides robust audit logging capabilities throughout the application
 */

import { Retraced } from '@retracedhq/retraced';
import {
  AuditEvent,
  AuditContext,
  AuditEventData,
  AUDIT_EVENTS,
  AUDIT_SEVERITY,
  AUDIT_CATEGORIES,
} from './types';
import { createAuditContextFromRequest } from './utils';
import { logger } from '@/lib/logger';

class AuditService {
  private retraced: Retraced | null = null;
  private isInitialized = false;

  constructor() {
    this.initialize();
  }

  private async initialize() {
    try {
      const retracedToken = process.env.RETRACED_API_TOKEN;
      const retracedProjectId = process.env.RETRACED_PROJECT_ID;
      const retracedEndpoint =
        process.env.RETRACED_ENDPOINT || 'https://api.retraced.io';

      if (!retracedToken || !retracedProjectId) {
        logger.warn(
          'Retraced not configured. Audit logging will be disabled.'
        );
        return;
      }

      this.retraced = new Retraced({
        apiToken: retracedToken,
        projectId: retracedProjectId,
        endpoint: retracedEndpoint,
      });

      this.isInitialized = true;
      logger.info('✅ Audit service initialized with Retraced');
    } catch (error) {
      logger.error('❌ Failed to initialize audit service:', error as Error);
    }
  }

  /**
   * Log an audit event
   */
  async logEvent(
    context: AuditContext,
    eventData: AuditEventData,
    customMetadata?: Record<string, any>
  ): Promise<void> {
    try {
      if (!this.isInitialized || !this.retraced) {
        logger.warn(
          'Audit service not initialized. Event not logged:',
          eventData.action
        );
        return;
      }

      const auditEvent: AuditEvent = {
        action: eventData.action,
        resource: eventData.resource,
        resourceId: eventData.resourceId,
        actor: {
          id: context.userId,
          name: context.userName,
          email: context.userEmail,
          role: context.userRole,
          tenantId: context.tenantId,
        },
        target: eventData.target,
        metadata: {
          ...eventData.metadata,
          ...customMetadata,
          severity: eventData.severity || AUDIT_SEVERITY.LOW,
          category: eventData.category || AUDIT_CATEGORIES.DATA_ACCESS,
          sessionId: context.sessionId,
        },
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        timestamp: new Date(),
        tenantId: context.tenantId,
        projectId: context.projectId,
        organizationId: context.organizationId,
      };

      await this.retraced.reportEvent({
        action: auditEvent.action,
        crud: this.getCrudOperation(eventData.action),
        created: auditEvent.timestamp,
        received: auditEvent.timestamp,
        fields: {
          resource: auditEvent.resource,
          resourceId: auditEvent.resourceId,
          actor: auditEvent.actor,
          target: auditEvent.target,
          metadata: auditEvent.metadata,
          ipAddress: auditEvent.ipAddress,
          userAgent: auditEvent.userAgent,
          tenantId: auditEvent.tenantId,
          projectId: auditEvent.projectId,
          organizationId: auditEvent.organizationId,
        },
        sourceIp: auditEvent.ipAddress,
        description: this.generateEventDescription(auditEvent),
        actor: {
          id: auditEvent.actor.id,
          name: auditEvent.actor.name,
          href: `#actor.${auditEvent.actor.id}`,
          fields: {
            email: auditEvent.actor.email,
            role: auditEvent.actor.role,
            tenantId: auditEvent.actor.tenantId,
          },
        },
        target: auditEvent.target
          ? {
              id: auditEvent.target.id,
              name: auditEvent.target.name,
              href: `#target.${auditEvent.target.id}`,
              type: auditEvent.target.type,
            }
          : undefined,
      });

      logger.info(
        `📝 Audit event logged: ${eventData.action} by ${context.userEmail}`
      );
    } catch (error) {
      logger.error('❌ Failed to log audit event:', error as Error);
      // Don't throw error to prevent breaking the main application flow
    }
  }

  /**
   * Log authentication events
   */
  async logAuthEvent(
    context: AuditContext,
    action: string,
    success: boolean,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent(context, {
      action,
      resource: 'session',
      metadata: {
        ...metadata,
        success,
        severity: success ? AUDIT_SEVERITY.LOW : AUDIT_SEVERITY.MEDIUM,
        category: AUDIT_CATEGORIES.AUTHENTICATION,
      },
    });
  }

  /**
   * Log user management events
   */
  async logUserEvent(
    context: AuditContext,
    action: string,
    targetUserId: string,
    targetUserName: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent(context, {
      action,
      resource: 'user',
      resourceId: targetUserId,
      target: {
        id: targetUserId,
        name: targetUserName,
        type: 'user',
      },
      metadata: {
        ...metadata,
        severity: this.getUserEventSeverity(action),
        category: AUDIT_CATEGORIES.AUTHORIZATION,
      },
    });
  }

  /**
   * Log tenant management events
   */
  async logTenantEvent(
    context: AuditContext,
    action: string,
    tenantId: string,
    tenantName: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent(context, {
      action,
      resource: 'tenant',
      resourceId: tenantId,
      target: {
        id: tenantId,
        name: tenantName,
        type: 'tenant',
      },
      metadata: {
        ...metadata,
        severity: this.getTenantEventSeverity(action),
        category: AUDIT_CATEGORIES.SYSTEM_ADMINISTRATION,
      },
    });
  }

  /**
   * Log file management events
   */
  async logFileEvent(
    context: AuditContext,
    action: string,
    fileId: string,
    fileName: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent(context, {
      action,
      resource: 'file',
      resourceId: fileId,
      target: {
        id: fileId,
        name: fileName,
        type: 'file',
      },
      metadata: {
        ...metadata,
        severity: this.getFileEventSeverity(action),
        category: AUDIT_CATEGORIES.DATA_ACCESS,
      },
    });
  }

  /**
   * Log billing events
   */
  async logBillingEvent(
    context: AuditContext,
    action: string,
    subscriptionId?: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent(context, {
      action,
      resource: 'billing',
      resourceId: subscriptionId,
      metadata: {
        ...metadata,
        severity: this.getBillingEventSeverity(action),
        category: AUDIT_CATEGORIES.BILLING,
      },
    });
  }

  /**
   * Log system events
   */
  async logSystemEvent(
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent(context, {
      action,
      resource: 'system',
      metadata: {
        ...metadata,
        severity: AUDIT_SEVERITY.HIGH,
        category: AUDIT_CATEGORIES.SYSTEM_ADMINISTRATION,
      },
    });
  }

  /**
   * Log security events
   */
  async logSecurityEvent(
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent(context, {
      action,
      resource: 'security',
      metadata: {
        ...metadata,
        severity: AUDIT_SEVERITY.CRITICAL,
        category: AUDIT_CATEGORIES.SECURITY,
      },
    });
  }

  /**
   * Get audit events for a specific resource
   */
  async getAuditTrail(
    resource: string,
    resourceId?: string,
    tenantId?: string,
    limit = 100,
    offset = 0
  ): Promise<any[]> {
    try {
      if (!this.isInitialized || !this.retraced) {
        logger.warn('Audit service not initialized');
        return [];
      }

      const query = {
        limit,
        offset,
        ...(resourceId && { resourceId }),
        ...(tenantId && { tenantId }),
      };

      const result = await this.retraced.query(query);
      return result.events || [];
    } catch (error) {
      logger.error('❌ Failed to get audit trail:', error as Error);
      return [];
    }
  }

  /**
   * Search audit events
   */
  async searchAuditEvents(query: {
    action?: string;
    resource?: string;
    actorId?: string;
    tenantId?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }): Promise<any[]> {
    try {
      if (!this.isInitialized || !this.retraced) {
        logger.warn('Audit service not initialized');
        return [];
      }

      const result = await this.retraced.query(query);
      return result.events || [];
    } catch (error) {
      logger.error('❌ Failed to search audit events:', error as Error);
      return [];
    }
  }

  // Helper methods
  private getCrudOperation(action: string): 'c' | 'r' | 'u' | 'd' {
    if (action.includes('created') || action.includes('created')) return 'c';
    if (action.includes('updated') || action.includes('modified')) return 'u';
    if (action.includes('deleted') || action.includes('removed')) return 'd';
    return 'r';
  }

  private generateEventDescription(event: AuditEvent): string {
    const actor = event.actor.name || event.actor.email;
    const target = event.target ? ` on ${event.target.name}` : '';
    return `${actor} performed ${event.action}${target}`;
  }

  private getUserEventSeverity(action: string): string {
    if (action.includes('deleted') || action.includes('deactivated'))
      return AUDIT_SEVERITY.HIGH;
    if (action.includes('role') || action.includes('permission'))
      return AUDIT_SEVERITY.MEDIUM;
    return AUDIT_SEVERITY.LOW;
  }

  private getTenantEventSeverity(action: string): string {
    if (action.includes('deleted') || action.includes('deactivated'))
      return AUDIT_SEVERITY.CRITICAL;
    if (action.includes('created') || action.includes('updated'))
      return AUDIT_SEVERITY.HIGH;
    return AUDIT_SEVERITY.MEDIUM;
  }

  private getFileEventSeverity(action: string): string {
    if (action.includes('deleted') || action.includes('shared'))
      return AUDIT_SEVERITY.MEDIUM;
    return AUDIT_SEVERITY.LOW;
  }

  private getBillingEventSeverity(action: string): string {
    if (action.includes('failed') || action.includes('cancelled'))
      return AUDIT_SEVERITY.HIGH;
    if (action.includes('payment') || action.includes('subscription'))
      return AUDIT_SEVERITY.MEDIUM;
    return AUDIT_SEVERITY.LOW;
  }
}

// Export singleton instance
export const auditService = new AuditService();

// Export convenience functions
export const audit = {
  logEvent: (
    context: AuditContext,
    eventData: AuditEventData,
    metadata?: Record<string, any>
  ) => auditService.logEvent(context, eventData, metadata),

  // Add the missing log function that API routes are using
  log: (
    context: AuditContext,
    action: string,
    success: boolean,
    category?: string,
    resourceId?: string,
    resourceName?: string,
    metadata?: Record<string, any>
  ) =>
    auditService.logEvent(context, {
      action,
      resource: category || 'system',
      resourceId,
      target: resourceName
        ? {
            id: resourceId || '',
            name: resourceName,
            type: category || 'system',
          }
        : undefined,
      metadata: {
        ...metadata,
        success,
        severity: success ? AUDIT_SEVERITY.LOW : AUDIT_SEVERITY.MEDIUM,
        category: category || AUDIT_CATEGORIES.SYSTEM_ADMINISTRATION,
      },
    }),

  logAuth: (
    context: AuditContext,
    action: string,
    success: boolean,
    metadata?: Record<string, any>
  ) => auditService.logAuthEvent(context, action, success, metadata),

  logUser: (
    context: AuditContext,
    action: string,
    targetUserId: string,
    targetUserName: string,
    metadata?: Record<string, any>
  ) =>
    auditService.logUserEvent(
      context,
      action,
      targetUserId,
      targetUserName,
      metadata
    ),

  logTenant: (
    context: AuditContext,
    action: string,
    tenantId: string,
    tenantName: string,
    metadata?: Record<string, any>
  ) =>
    auditService.logTenantEvent(
      context,
      action,
      tenantId,
      tenantName,
      metadata
    ),

  logFile: (
    context: AuditContext,
    action: string,
    fileId: string,
    fileName: string,
    metadata?: Record<string, any>
  ) => auditService.logFileEvent(context, action, fileId, fileName, metadata),

  logBilling: (
    context: AuditContext,
    action: string,
    subscriptionId?: string,
    metadata?: Record<string, any>
  ) => auditService.logBillingEvent(context, action, subscriptionId, metadata),

  logSystem: (
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ) => auditService.logSystemEvent(context, action, metadata),

  logSecurity: (
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ) => auditService.logSecurityEvent(context, action, metadata),

  getTrail: (
    resource: string,
    resourceId?: string,
    tenantId?: string,
    limit?: number,
    offset?: number
  ) =>
    auditService.getAuditTrail(resource, resourceId, tenantId, limit, offset),

  search: (query: any) => auditService.searchAuditEvents(query),
};

// Export the missing function that API routes are trying to import
export const createAuditContextFromHeaders = createAuditContextFromRequest;
