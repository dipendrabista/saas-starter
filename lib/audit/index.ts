/**
 * Main Audit System Entry Point
 *
 * Provides a unified interface for audit logging that automatically
 * switches between Retraced and Custom database-based audit systems
 */

import { auditConfig, isAuditEnabled } from './config';
import { audit as retracedAudit } from './service';
import { customAudit } from './custom-service';
import { prismaAudit } from './prisma-service';
import { createAuditContextFromRequest } from './utils';
import { logger } from '@/lib/logger';

// Determine which audit service to use
const getAuditService = () => {
  if (!isAuditEnabled()) {
    return null;
  }

  switch (auditConfig.provider) {
    case 'retraced':
      return retracedAudit;
    case 'custom':
      return customAudit;
    case 'prisma':
    default:
      return prismaAudit;
  }
};

// Get the active audit service
const activeAuditService = getAuditService();

// Export the unified audit interface
export const audit = {
  // Check if audit is enabled and service is available
  isEnabled: () => isAuditEnabled() && activeAuditService !== null,

  // Get current provider
  getProvider: () => auditConfig.provider,

  // Log general events
  logEvent: async (context: unknown, eventData: unknown, metadata?: any) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    return activeAuditService.logEvent(context, eventData, metadata);
  },

  // Log with simplified interface
  log: async (
    context: unknown,
    action: string,
    success: boolean,
    category?: string,
    resourceId?: string,
    resourceName?: string,
    metadata?: any
  ) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    return activeAuditService.log(
      context,
      action,
      success,
      category,
      resourceId,
      resourceName,
      metadata
    );
  },

  // Log authentication events
  logAuth: async (context: unknown, action: string, metadata?: any) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    // Extract success flag from metadata, default to true
    const success = metadata?.success !== undefined ? metadata.success : true;

    // For prisma/custom, pass success parameter
    if (
      auditConfig.provider === 'prisma' ||
      auditConfig.provider === 'custom'
    ) {
      return activeAuditService.logAuth(context, action, success, metadata);
    }
    // For retraced, use old signature
    return activeAuditService.logAuth(context, action, success, metadata);
  },

  // Log authorization events
  logAuthorization: async (context: unknown, action: string, metadata?: any) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    if (
      auditConfig.provider === 'prisma' ||
      auditConfig.provider === 'custom'
    ) {
      return activeAuditService.logAuthorization(context, action, metadata);
    }
    return activeAuditService.log(
      context,
      action,
      true,
      'AUTHORIZATION',
      undefined,
      undefined,
      metadata
    );
  },

  // Log data access events
  logDataAccess: async (context: unknown, action: string, metadata?: any) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    if (
      auditConfig.provider === 'prisma' ||
      auditConfig.provider === 'custom'
    ) {
      return activeAuditService.logDataAccess(context, action, metadata);
    }
    return activeAuditService.log(
      context,
      action,
      true,
      'DATA_ACCESS',
      undefined,
      undefined,
      metadata
    );
  },

  // Log data modification events
  logDataModification: async (context: unknown, action: string, metadata?: any) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    if (
      auditConfig.provider === 'prisma' ||
      auditConfig.provider === 'custom'
    ) {
      return activeAuditService.logDataModification(context, action, metadata);
    }
    return activeAuditService.log(
      context,
      action,
      true,
      'DATA_MODIFICATION',
      undefined,
      undefined,
      metadata
    );
  },

  // Log error events
  logError: async (
    context: unknown,
    action: string,
    error: Error,
    metadata?: any
  ) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    if (
      auditConfig.provider === 'prisma' ||
      auditConfig.provider === 'custom'
    ) {
      return activeAuditService.logError(context, action, error, metadata);
    }
    return activeAuditService.log(
      context,
      action,
      false,
      'ERROR',
      undefined,
      undefined,
      {
        error: error.message,
        stack: error.stack,
        ...metadata,
      }
    );
  },

  // Log user interaction events
  logInteraction: async (context: unknown, action: string, metadata?: any) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    if (
      auditConfig.provider === 'prisma' ||
      auditConfig.provider === 'custom'
    ) {
      return activeAuditService.logInteraction(context, action, metadata);
    }
    return activeAuditService.log(
      context,
      action,
      true,
      'USER_INTERACTION',
      undefined,
      undefined,
      metadata
    );
  },

  // Log user events
  logUser: async (
    context: unknown,
    action: string,
    targetUserId: string,
    targetUserName: string,
    metadata?: any
  ) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    return activeAuditService.logUser(
      context,
      action,
      targetUserId,
      targetUserName,
      metadata
    );
  },

  // Log tenant events
  logTenant: async (
    context: unknown,
    action: string,
    tenantId: string,
    tenantName: string,
    metadata?: any
  ) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    return activeAuditService.logTenant(
      context,
      action,
      tenantId,
      tenantName,
      metadata
    );
  },

  // Log file events
  logFile: async (
    context: unknown,
    action: string,
    fileId: string,
    fileName: string,
    metadata?: any
  ) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    return activeAuditService.logFile(
      context,
      action,
      fileId,
      fileName,
      metadata
    );
  },

  // Log billing events
  logBilling: async (
    context: unknown,
    action: string,
    subscriptionId?: string,
    metadata?: any
  ) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    return activeAuditService.logBilling(
      context,
      action,
      subscriptionId,
      metadata
    );
  },

  // Log system events
  logSystem: async (context: unknown, action: string, metadata?: any) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    return activeAuditService.logSystem(context, action, metadata);
  },

  // Log security events
  logSecurity: async (context: unknown, action: string, metadata?: any) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return;
    }
    return activeAuditService.logSecurity(context, action, metadata);
  },

  // Get audit trail
  getTrail: async (
    resource: string,
    resourceId?: string,
    tenantId?: string,
    limit?: number,
    offset?: number
  ) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return [];
    }
    return activeAuditService.getTrail(
      resource,
      resourceId,
      tenantId,
      limit,
      offset
    );
  },

  // Search audit events
  search: async (query: any) => {
    if (!activeAuditService) {
      logger.warn('Audit service not available');
      return [];
    }
    return activeAuditService.search(query);
  },

  // Get audit statistics (custom and prisma services only)
  getStats: async (tenantId?: string, days?: number) => {
    if (
      !activeAuditService ||
      (auditConfig.provider !== 'custom' && auditConfig.provider !== 'prisma')
    ) {
      logger.warn(
        'Audit statistics only available with custom or prisma service'
      );
      return null;
    }
    return (activeAuditService as any).getStats(tenantId, days);
  },

  // Cleanup old logs (custom and prisma services only)
  cleanup: async (retentionDays?: number) => {
    if (
      !activeAuditService ||
      (auditConfig.provider !== 'custom' && auditConfig.provider !== 'prisma')
    ) {
      logger.warn(
        'Audit cleanup only available with custom or prisma service'
      );
      return 0;
    }
    return (activeAuditService as any).cleanup(retentionDays);
  },
};

// Export utility functions
export { createAuditContextFromRequest as createAuditContextFromHeaders } from './utils';

// Export types
export * from './types';

// Export configuration
export { auditConfig, isAuditEnabled, validateAuditConfig } from './config';

// Export individual services for advanced usage
export { audit as retracedAudit } from './service';
export { customAudit } from './custom-service';
export { prismaAudit } from './prisma-service';

// Log initialization
logger.info(
  `🔍 Audit system initialized with provider: ${auditConfig.provider}`
);
logger.info(`📊 Audit logging ${audit.isEnabled() ? 'enabled' : 'disabled'}`);
