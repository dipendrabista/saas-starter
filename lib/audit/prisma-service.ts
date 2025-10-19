/**
 * Prisma-based Custom Audit Service
 *
 * A robust audit logging system using Prisma ORM for database operations
 * Provides Retraced-like functionality without external dependencies
 */

import { PrismaClient } from '@prisma/client';
import {
  AuditEvent,
  AuditContext,
  AuditEventData,
  AUDIT_EVENTS,
  AUDIT_SEVERITY,
  AUDIT_CATEGORIES,
} from './types';
import { createAuditContextFromRequest } from './utils';
import { freeAuditConfig, isFreeAuditEnabled } from './free-config';
import { logger } from '@/lib/logger';
import React from 'react';

class PrismaAuditService {
  private prisma: PrismaClient;
  private isInitialized = false;
  private eventQueue: React.FormEvent[] = [];
  private flushTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.prisma = new PrismaClient();
    this.initialize();
  }

  private async initialize() {
    try {
      if (!isFreeAuditEnabled()) {
        logger.warn('Prisma audit service is disabled');
        return;
      }

      this.isInitialized = true;
      this.startFlushTimer();

      logger.info('✅ Prisma audit service initialized');
    } catch (error) {
      logger.error('❌ Failed to initialize Prisma audit service:', error as Error);
    }
  }

  private startFlushTimer() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }

    this.flushTimer = setInterval(() => {
      this.flushEvents();
    }, freeAuditConfig.database.flushInterval);
  }

  private async flushEvents() {
    if (this.eventQueue.length === 0) return;

    const eventsToFlush = [...this.eventQueue];
    this.eventQueue = [];

    try {
      // Note: skipDuplicates not supported in SQLite, removed for compatibility
      await this.prisma.auditLog.createMany({
        data: eventsToFlush,
      });

      logger.info(`📝 Flushed ${eventsToFlush.length} audit events`);
    } catch (error) {
      logger.error('❌ Failed to flush audit events:', error as Error);
      // Re-queue events for retry
      this.eventQueue.unshift(...eventsToFlush);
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
      if (!this.isInitialized) {
        logger.warn(
          'Prisma audit service not initialized. Event not logged:',
          eventData.action
        );
        return;
      }

      const auditLog = {
        action: eventData.action,
        resource: eventData.resource,
        resourceId: eventData.resourceId,
        actorId: context.userId,
        actorName: context.userName,
        actorEmail: context.userEmail,
        actorRole: context.userRole,
        targetId: eventData.target?.id,
        targetName: eventData.target?.name,
        targetType: eventData.target?.type,
        // Store metadata as JSON string for SQLite compatibility
        metadata: JSON.stringify({
          ...eventData.metadata,
          ...customMetadata,
          severity: eventData.severity || AUDIT_SEVERITY.LOW,
          category: eventData.category || AUDIT_CATEGORIES.DATA_ACCESS,
          sessionId: context.sessionId,
        }),
        severity: eventData.severity || AUDIT_SEVERITY.LOW,
        category: eventData.category || AUDIT_CATEGORIES.DATA_ACCESS,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        sessionId: context.sessionId,
        tenantId: context.tenantId,
        projectId: context.projectId,
        organizationId: context.organizationId,
        timestamp: new Date(),
      };

      // Add to queue for batch processing
      this.eventQueue.push(auditLog);

      // If queue is full, flush immediately
      if (this.eventQueue.length >= freeAuditConfig.database.batchSize) {
        await this.flushEvents();
      }

      logger.info(
        `📝 Audit event queued: ${eventData.action} by ${context.userEmail}`
      );
    } catch (error) {
      logger.error('❌ Failed to log audit event:', error as Error);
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
   * Log data access events
   */
  async logDataAccess(
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent(context, {
      action,
      resource: metadata?.resource || 'data',
      resourceId: metadata?.resourceId,
      metadata: {
        ...metadata,
        severity: AUDIT_SEVERITY.LOW,
        category: AUDIT_CATEGORIES.DATA_ACCESS,
      },
    });
  }

  /**
   * Log data modification events
   */
  async logDataModification(
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent(context, {
      action,
      resource: metadata?.resource || 'data',
      resourceId: metadata?.resourceId,
      metadata: {
        ...metadata,
        severity: AUDIT_SEVERITY.MEDIUM,
        category: AUDIT_CATEGORIES.DATA_MODIFICATION,
      },
    });
  }

  /**
   * Log authorization events
   */
  async logAuthorization(
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent(context, {
      action,
      resource: metadata?.resource || 'authorization',
      resourceId: metadata?.resourceId,
      metadata: {
        ...metadata,
        severity: AUDIT_SEVERITY.MEDIUM,
        category: AUDIT_CATEGORIES.AUTHORIZATION,
      },
    });
  }

  /**
   * Log error events
   */
  async logError(
    context: AuditContext,
    action: string,
    error: Error,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent(context, {
      action,
      resource: metadata?.resource || 'error',
      resourceId: metadata?.resourceId,
      metadata: {
        ...metadata,
        error: error.message,
        stack: error.stack,
        severity: AUDIT_SEVERITY.HIGH,
        category: AUDIT_CATEGORIES.SECURITY,
      },
    });
  }

  /**
   * Log user interaction events
   */
  async logInteraction(
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent(context, {
      action,
      resource: metadata?.resource || 'interaction',
      resourceId: metadata?.resourceId,
      metadata: {
        ...metadata,
        severity: AUDIT_SEVERITY.LOW,
        category: AUDIT_CATEGORIES.DATA_ACCESS,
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
      if (!this.isInitialized) {
        logger.warn('Prisma audit service not initialized');
        return [];
      }

      const where: React.FormEvent = { resource };
      if (resourceId) where.resourceId = resourceId;
      if (tenantId) where.tenantId = tenantId;

      const result = await this.prisma.auditLog.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        take: limit,
        skip: offset,
        include: {
          actor: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
          tenant: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      });

      return result;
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
    category?: string;
    severity?: string;
    search?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }): Promise<any[]> {
    try {
      if (!this.isInitialized) {
        logger.warn('Prisma audit service not initialized');
        return [];
      }

      const where: React.FormEvent = {};

      if (query.action) where.action = query.action;
      if (query.resource) where.resource = query.resource;
      if (query.actorId) where.actorId = query.actorId;
      if (query.tenantId) where.tenantId = query.tenantId;
      if (query.category) where.category = query.category;
      if (query.severity) where.severity = query.severity;
      if (query.startDate || query.endDate) {
        where.timestamp = {};
        if (query.startDate) where.timestamp.gte = query.startDate;
        if (query.endDate) where.timestamp.lte = query.endDate;
      }

      const result = await this.prisma.auditLog.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        take: query.limit || 100,
        skip: query.offset || 0,
        include: {
          actor: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
          tenant: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      });

      // Filter by search query (SQLite doesn't support case-insensitive contains)
      let filteredResult = result;
      if (query.search) {
        const searchLower = query.search.toLowerCase();
        filteredResult = result.filter(
          (log: any) =>
            log.action?.toLowerCase().includes(searchLower) ||
            log.actorName?.toLowerCase().includes(searchLower) ||
            log.resource?.toLowerCase().includes(searchLower)
        );
      }

      return filteredResult;
    } catch (error) {
      logger.error('❌ Failed to search audit events:', error as Error);
      return [];
    }
  }

  /**
   * Get audit statistics
   */
  async getAuditStats(
    tenantId?: string,
    days = 30
  ): Promise<{
    totalEvents: number;
    eventsByAction: Record<string, number>;
    eventsBySeverity: Record<string, number>;
    eventsByCategory: Record<string, number>;
    topActors: Array<{ actorId: string; actorName: string; count: number }>;
  }> {
    try {
      if (!this.isInitialized) {
        return {
          totalEvents: 0,
          eventsByAction: {},
          eventsBySeverity: {},
          eventsByCategory: {},
          topActors: [],
        };
      }

      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const where: React.FormEvent = {
        timestamp: { gte: startDate },
      };
      if (tenantId) where.tenantId = tenantId;

      const [
        totalEvents,
        actionStats,
        severityStats,
        categoryStats,
        actorStats,
      ] = await Promise.all([
        this.prisma.auditLog.count({ where }),
        this.prisma.auditLog.groupBy({
          by: ['action'],
          where,
          _count: { action: true },
          orderBy: { _count: { action: 'desc' } },
        }),
        this.prisma.auditLog.groupBy({
          by: ['severity'],
          where,
          _count: { severity: true },
        }),
        this.prisma.auditLog.groupBy({
          by: ['category'],
          where,
          _count: { category: true },
        }),
        this.prisma.auditLog.groupBy({
          by: ['actorId', 'actorName'],
          where,
          _count: { actorId: true },
          orderBy: { _count: { actorId: 'desc' } },
          take: 10,
        }),
      ]);

      return {
        totalEvents,
        eventsByAction: Object.fromEntries(
          actionStats.map((stat) => [stat.action, stat._count.action])
        ),
        eventsBySeverity: Object.fromEntries(
          severityStats.map((stat) => [stat.severity, stat._count.severity])
        ),
        eventsByCategory: Object.fromEntries(
          categoryStats.map((stat) => [stat.category, stat._count.category])
        ),
        topActors: actorStats.map((stat) => ({
          actorId: stat.actorId,
          actorName: stat.actorName,
          count: stat._count.actorId,
        })),
      };
    } catch (error) {
      logger.error('❌ Failed to get audit stats:', error as Error);
      return {
        totalEvents: 0,
        eventsByAction: {},
        eventsBySeverity: {},
        eventsByCategory: {},
        topActors: [],
      };
    }
  }

  /**
   * Clean up old audit logs
   */
  async cleanupOldLogs(retentionDays = 90): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

      const result = await this.prisma.auditLog.deleteMany({
        where: {
          timestamp: { lt: cutoffDate },
        },
      });

      logger.info(
        `🧹 Cleaned up ${result.count} old audit logs older than ${retentionDays} days`
      );
      return result.count;
    } catch (error) {
      logger.error('❌ Failed to cleanup old audit logs:', error as Error);
      return 0;
    }
  }

  // Helper methods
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

  /**
   * Graceful shutdown
   */
  async shutdown(): Promise<void> {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }

    // Flush remaining events
    await this.flushEvents();

    // Close database connection
    await this.prisma.$disconnect();
  }
}

// Export singleton instance
export const prismaAuditService = new PrismaAuditService();

// Export convenience functions (same interface as Retraced service)
export const prismaAudit = {
  logEvent: (
    context: AuditContext,
    eventData: AuditEventData,
    metadata?: Record<string, any>
  ) => prismaAuditService.logEvent(context, eventData, metadata),

  log: (
    context: AuditContext,
    action: string,
    success: boolean,
    category?: string,
    resourceId?: string,
    resourceName?: string,
    metadata?: Record<string, any>
  ) =>
    prismaAuditService.logEvent(context, {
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
  ) => prismaAuditService.logAuthEvent(context, action, success, metadata),

  logUser: (
    context: AuditContext,
    action: string,
    targetUserId: string,
    targetUserName: string,
    metadata?: Record<string, any>
  ) =>
    prismaAuditService.logUserEvent(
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
    prismaAuditService.logTenantEvent(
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
  ) =>
    prismaAuditService.logFileEvent(
      context,
      action,
      fileId,
      fileName,
      metadata
    ),

  logBilling: (
    context: AuditContext,
    action: string,
    subscriptionId?: string,
    metadata?: Record<string, any>
  ) =>
    prismaAuditService.logBillingEvent(
      context,
      action,
      subscriptionId,
      metadata
    ),

  logSystem: (
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ) => prismaAuditService.logSystemEvent(context, action, metadata),

  logSecurity: (
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ) => prismaAuditService.logSecurityEvent(context, action, metadata),

  logDataAccess: (
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ) => prismaAuditService.logDataAccess(context, action, metadata),

  logDataModification: (
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ) => prismaAuditService.logDataModification(context, action, metadata),

  logAuthorization: (
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ) => prismaAuditService.logAuthorization(context, action, metadata),

  logError: (
    context: AuditContext,
    action: string,
    error: Error,
    metadata?: Record<string, any>
  ) => prismaAuditService.logError(context, action, error, metadata),

  logInteraction: (
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ) => prismaAuditService.logInteraction(context, action, metadata),

  getTrail: (
    resource: string,
    resourceId?: string,
    tenantId?: string,
    limit?: number,
    offset?: number
  ) =>
    prismaAuditService.getAuditTrail(
      resource,
      resourceId,
      tenantId,
      limit,
      offset
    ),

  search: (query: any) => prismaAuditService.searchAuditEvents(query),

  getStats: (tenantId?: string, days?: number) =>
    prismaAuditService.getAuditStats(tenantId, days),

  cleanup: (retentionDays?: number) =>
    prismaAuditService.cleanupOldLogs(retentionDays),
};

// Export the missing function that API routes are trying to import
export const createAuditContextFromHeaders = createAuditContextFromRequest;
