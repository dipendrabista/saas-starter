/**
 * Custom Robust Audit Service
 * 
 * A comprehensive audit logging system that provides Retraced-like functionality
 * without external dependencies. Stores audit logs in your own database.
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

// Extend Prisma schema to include audit logs
interface AuditLog {
  id: string;
  action: string;
  resource: string;
  resourceId?: string;
  actorId: string;
  actorName: string;
  actorEmail?: string;
  actorRole?: string;
  targetId?: string;
  targetName?: string;
  targetType?: string;
  metadata: unknown;
  severity: string;
  category: string;
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
  tenantId?: string;
  projectId?: string;
  organizationId?: string;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

class CustomAuditService {
  private prisma: PrismaClient;
  private isInitialized = false;
  private eventQueue: AuditLog[] = [];
  private flushTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.prisma = new PrismaClient();
    this.initialize();
  }

  private async initialize() {
    try {
      // Only initialize if custom provider is selected
      const auditProvider = process.env.AUDIT_PROVIDER || 'prisma';
      if (auditProvider !== 'custom') {
        // Silently skip initialization for non-custom providers
        return;
      }

      if (!isFreeAuditEnabled()) {
        logger.warn('Custom audit service is disabled');
        return;
      }

      // Create audit_logs table if it doesn't exist
      await this.createAuditTable();
      
      this.isInitialized = true;
      this.startFlushTimer();
      
      logger.info('✅ Custom audit service initialized');
    } catch (error) {
      logger.error('❌ Failed to initialize custom audit service:', error as Error);
    }
  }

  private async createAuditTable() {
    try {
      // This would be handled by Prisma migrations in a real setup
      // For now, we'll assume the table exists or create it via raw SQL
      await this.prisma.$executeRaw`
        CREATE TABLE IF NOT EXISTS audit_logs (
          id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
          action VARCHAR(255) NOT NULL,
          resource VARCHAR(255) NOT NULL,
          resource_id VARCHAR(255),
          actor_id VARCHAR(255) NOT NULL,
          actor_name VARCHAR(255) NOT NULL,
          actor_email VARCHAR(255),
          actor_role VARCHAR(255),
          target_id VARCHAR(255),
          target_name VARCHAR(255),
          target_type VARCHAR(255),
          metadata JSON,
          severity VARCHAR(50) NOT NULL,
          category VARCHAR(100) NOT NULL,
          ip_address VARCHAR(45),
          user_agent TEXT,
          session_id VARCHAR(255),
          tenant_id VARCHAR(255),
          project_id VARCHAR(255),
          organization_id VARCHAR(255),
          timestamp TIMESTAMP NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_action (action),
          INDEX idx_resource (resource),
          INDEX idx_actor_id (actor_id),
          INDEX idx_tenant_id (tenant_id),
          INDEX idx_timestamp (timestamp),
          INDEX idx_severity (severity),
          INDEX idx_category (category)
        )
      `;
    } catch (error) {
      logger.error('❌ Failed to create audit table:', error as Error);
      throw error;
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
      await this.prisma.$executeRaw`
        INSERT INTO audit_logs (
          id, action, resource, resource_id, actor_id, actor_name, actor_email, actor_role,
          target_id, target_name, target_type, metadata, severity, category,
          ip_address, user_agent, session_id, tenant_id, project_id, organization_id, timestamp
        ) VALUES ${this.buildInsertValues(eventsToFlush)}
      `;

      logger.info(`📝 Flushed ${eventsToFlush.length} audit events`);
    } catch (error) {
      logger.error('❌ Failed to flush audit events:', error as Error);
      // Re-queue events for retry
      this.eventQueue.unshift(...eventsToFlush);
    }
  }

  private buildInsertValues(events: AuditLog[]): string {
    return events.map(event => 
      `('${event.id}', '${event.action}', '${event.resource}', ${event.resourceId ? `'${event.resourceId}'` : 'NULL'}, 
       '${event.actorId}', '${event.actorName}', ${event.actorEmail ? `'${event.actorEmail}'` : 'NULL'}, 
       ${event.actorRole ? `'${event.actorRole}'` : 'NULL'}, ${event.targetId ? `'${event.targetId}'` : 'NULL'}, 
       ${event.targetName ? `'${event.targetName}'` : 'NULL'}, ${event.targetType ? `'${event.targetType}'` : 'NULL'}, 
       '${JSON.stringify(event.metadata)}', '${event.severity}', '${event.category}', 
       ${event.ipAddress ? `'${event.ipAddress}'` : 'NULL'}, ${event.userAgent ? `'${event.userAgent}'` : 'NULL'}, 
       ${event.sessionId ? `'${event.sessionId}'` : 'NULL'}, ${event.tenantId ? `'${event.tenantId}'` : 'NULL'}, 
       ${event.projectId ? `'${event.projectId}'` : 'NULL'}, ${event.organizationId ? `'${event.organizationId}'` : 'NULL'}, 
       '${event.timestamp.toISOString()}')`
    ).join(', ');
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
        logger.warn('Custom audit service not initialized. Event not logged:', eventData.action);
        return;
      }

      const auditLog: AuditLog = {
        id: this.generateId(),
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
        metadata: {
          ...eventData.metadata,
          ...customMetadata,
          severity: eventData.severity || AUDIT_SEVERITY.LOW,
          category: eventData.category || AUDIT_CATEGORIES.DATA_ACCESS,
          sessionId: context.sessionId,
        },
        severity: eventData.severity || AUDIT_SEVERITY.LOW,
        category: eventData.category || AUDIT_CATEGORIES.DATA_ACCESS,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        sessionId: context.sessionId,
        tenantId: context.tenantId,
        projectId: context.projectId,
        organizationId: context.organizationId,
        timestamp: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Add to queue for batch processing
      this.eventQueue.push(auditLog);

      // If queue is full, flush immediately
      if (this.eventQueue.length >= freeAuditConfig.database.batchSize) {
        await this.flushEvents();
      }

      logger.info(`📝 Audit event queued: ${eventData.action} by ${context.userEmail}`);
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
   * Get audit events for a specific resource
   */
  async getAuditTrail(
    resource: string,
    resourceId?: string,
    tenantId?: string,
    limit = 100,
    offset = 0
  ): Promise<AuditLog[]> {
    try {
      if (!this.isInitialized) {
        logger.warn('Custom audit service not initialized');
        return [];
      }

      const whereClause = this.buildWhereClause(resource, resourceId, tenantId);
      
      const result = await this.prisma.$queryRaw<AuditLog[]>`
        SELECT * FROM audit_logs 
        WHERE ${whereClause}
        ORDER BY timestamp DESC 
        LIMIT ${limit} OFFSET ${offset}
      `;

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
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }): Promise<AuditLog[]> {
    try {
      if (!this.isInitialized) {
        logger.warn('Custom audit service not initialized');
        return [];
      }

      const whereConditions: string[] = [];
      
      if (query.action) whereConditions.push(`action = '${query.action}'`);
      if (query.resource) whereConditions.push(`resource = '${query.resource}'`);
      if (query.actorId) whereConditions.push(`actor_id = '${query.actorId}'`);
      if (query.tenantId) whereConditions.push(`tenant_id = '${query.tenantId}'`);
      if (query.startDate) whereConditions.push(`timestamp >= '${query.startDate.toISOString()}'`);
      if (query.endDate) whereConditions.push(`timestamp <= '${query.endDate.toISOString()}'`);

      const whereClause = whereConditions.length > 0 ? whereConditions.join(' AND ') : '1=1';
      const limit = query.limit || 100;
      const offset = query.offset || 0;

      const result = await this.prisma.$queryRaw<AuditLog[]>`
        SELECT * FROM audit_logs 
        WHERE ${whereClause}
        ORDER BY timestamp DESC 
        LIMIT ${limit} OFFSET ${offset}
      `;

      return result;
    } catch (error) {
      logger.error('❌ Failed to search audit events:', error as Error);
      return [];
    }
  }

  /**
   * Get audit statistics
   */
  async getAuditStats(tenantId?: string, days = 30): Promise<{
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

      const whereClause = tenantId 
        ? `tenant_id = '${tenantId}' AND timestamp >= '${startDate.toISOString()}'`
        : `timestamp >= '${startDate.toISOString()}'`;

      const [totalResult, actionResult, severityResult, categoryResult, actorResult] = await Promise.all([
        this.prisma.$queryRaw<[{ count: number }]>`SELECT COUNT(*) as count FROM audit_logs WHERE ${whereClause}`,
        this.prisma.$queryRaw<Array<{ action: string; count: number }>>`SELECT action, COUNT(*) as count FROM audit_logs WHERE ${whereClause} GROUP BY action ORDER BY count DESC`,
        this.prisma.$queryRaw<Array<{ severity: string; count: number }>>`SELECT severity, COUNT(*) as count FROM audit_logs WHERE ${whereClause} GROUP BY severity`,
        this.prisma.$queryRaw<Array<{ category: string; count: number }>>`SELECT category, COUNT(*) as count FROM audit_logs WHERE ${whereClause} GROUP BY category`,
        this.prisma.$queryRaw<Array<{ actor_id: string; actor_name: string; count: number }>>`SELECT actor_id, actor_name, COUNT(*) as count FROM audit_logs WHERE ${whereClause} GROUP BY actor_id, actor_name ORDER BY count DESC LIMIT 10`,
      ]);

      return {
        totalEvents: totalResult[0]?.count || 0,
        eventsByAction: Object.fromEntries(actionResult.map(r => [r.action, r.count])),
        eventsBySeverity: Object.fromEntries(severityResult.map(r => [r.severity, r.count])),
        eventsByCategory: Object.fromEntries(categoryResult.map(r => [r.category, r.count])),
        topActors: actorResult.map(r => ({ actorId: r.actor_id, actorName: r.actor_name, count: r.count })),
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

      const result = await this.prisma.$executeRaw`
        DELETE FROM audit_logs 
        WHERE timestamp < '${cutoffDate.toISOString()}'
      `;

      logger.info(`🧹 Cleaned up old audit logs older than ${retentionDays} days`);
      return result;
    } catch (error) {
      logger.error('❌ Failed to cleanup old audit logs:', error as Error);
      return 0;
    }
  }

  // Helper methods
  private generateId(): string {
    return 'audit_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private buildWhereClause(resource: string, resourceId?: string, tenantId?: string): string {
    const conditions = [`resource = '${resource}'`];
    if (resourceId) conditions.push(`resource_id = '${resourceId}'`);
    if (tenantId) conditions.push(`tenant_id = '${tenantId}'`);
    return conditions.join(' AND ');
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
export const customAuditService = new CustomAuditService();

// Export convenience functions (same interface as Retraced service)
export const customAudit = {
  logEvent: (
    context: AuditContext,
    eventData: AuditEventData,
    metadata?: Record<string, any>
  ) => customAuditService.logEvent(context, eventData, metadata),

  log: (
    context: AuditContext,
    action: string,
    success: boolean,
    category?: string,
    resourceId?: string,
    resourceName?: string,
    metadata?: Record<string, any>
  ) =>
    customAuditService.logEvent(context, {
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
  ) => customAuditService.logAuthEvent(context, action, success, metadata),

  logUser: (
    context: AuditContext,
    action: string,
    targetUserId: string,
    targetUserName: string,
    metadata?: Record<string, any>
  ) =>
    customAuditService.logUserEvent(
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
    customAuditService.logTenantEvent(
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
  ) => customAuditService.logFileEvent(context, action, fileId, fileName, metadata),

  logBilling: (
    context: AuditContext,
    action: string,
    subscriptionId?: string,
    metadata?: Record<string, any>
  ) => customAuditService.logBillingEvent(context, action, subscriptionId, metadata),

  logSystem: (
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ) => customAuditService.logSystemEvent(context, action, metadata),

  logSecurity: (
    context: AuditContext,
    action: string,
    metadata?: Record<string, any>
  ) => customAuditService.logSecurityEvent(context, action, metadata),

  getTrail: (
    resource: string,
    resourceId?: string,
    tenantId?: string,
    limit?: number,
    offset?: number
  ) =>
    customAuditService.getAuditTrail(resource, resourceId, tenantId, limit, offset),

  search: (query: any) => customAuditService.searchAuditEvents(query),

  getStats: (tenantId?: string, days?: number) => 
    customAuditService.getAuditStats(tenantId, days),

  cleanup: (retentionDays?: number) => 
    customAuditService.cleanupOldLogs(retentionDays),
};

// Export the missing function that API routes are trying to import
export const createAuditContextFromHeaders = createAuditContextFromRequest;
