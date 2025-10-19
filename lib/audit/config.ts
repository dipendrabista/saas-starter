import { logger } from '@/lib/logger';
/**
 * Audit Configuration
 *
 * Centralized configuration for audit logging system
 */

export const auditConfig = {
  // Audit Provider Selection
  provider: process.env.AUDIT_PROVIDER || 'prisma', // 'retraced', 'custom', or 'prisma'

  // Retraced Configuration
  retraced: {
    apiToken: process.env.RETRACED_API_TOKEN,
    projectId: process.env.RETRACED_PROJECT_ID,
    endpoint: process.env.RETRACED_ENDPOINT || 'https://api.retraced.io',
  },

  // Custom Database Configuration
  custom: {
    tableName: process.env.AUDIT_TABLE_NAME || 'audit_logs',
    batchSize: parseInt(process.env.AUDIT_BATCH_SIZE || '100'),
    flushInterval: parseInt(process.env.AUDIT_FLUSH_INTERVAL || '5000'),
    maxRetries: parseInt(process.env.AUDIT_MAX_RETRIES || '3'),
    retryDelay: parseInt(process.env.AUDIT_RETRY_DELAY || '1000'),
  },

  // Feature Flags
  features: {
    enabled: process.env.ENABLE_AUDIT_LOGGING === 'true',
    logRequests: process.env.AUDIT_LOG_REQUESTS === 'true',
    logResponses: process.env.AUDIT_LOG_RESPONSES === 'true',
    logErrors: process.env.AUDIT_LOG_ERRORS === 'true',
    logUserInteractions: process.env.AUDIT_LOG_INTERACTIONS === 'true',
  },

  // Logging Configuration
  logging: {
    level: process.env.AUDIT_LOG_LEVEL || 'info',
    maxRetries: parseInt(process.env.AUDIT_MAX_RETRIES || '3'),
    retryDelay: parseInt(process.env.AUDIT_RETRY_DELAY || '1000'),
    batchSize: parseInt(process.env.AUDIT_BATCH_SIZE || '100'),
    flushInterval: parseInt(process.env.AUDIT_FLUSH_INTERVAL || '5000'),
  },

  // Security Configuration
  security: {
    redactFields: [
      'password',
      'token',
      'secret',
      'key',
      'authorization',
      'apiKey',
      'privateKey',
      'accessToken',
      'refreshToken',
      'sessionId',
    ],
    sensitivePatterns: [
      /password/i,
      /token/i,
      /secret/i,
      /key/i,
      /authorization/i,
      /api[_-]?key/i,
      /private[_-]?key/i,
      /access[_-]?token/i,
      /refresh[_-]?token/i,
      /session[_-]?id/i,
    ],
  },

  // Performance Configuration
  performance: {
    maxConcurrentRequests: parseInt(process.env.AUDIT_MAX_CONCURRENT || '10'),
    requestTimeout: parseInt(process.env.AUDIT_REQUEST_TIMEOUT || '5000'),
    enableCaching: process.env.AUDIT_ENABLE_CACHING === 'true',
    cacheSize: parseInt(process.env.AUDIT_CACHE_SIZE || '1000'),
    cacheTTL: parseInt(process.env.AUDIT_CACHE_TTL || '300000'), // 5 minutes
  },

  // Filtering Configuration
  filtering: {
    excludePaths: [
      '/api/health',
      '/api/status',
      '/_next',
      '/favicon.ico',
      '/api/audit', // Prevent recursive logging
    ],
    includePaths: [],
    excludeActions: [
      'audit.dashboard_accessed',
      'audit.queried',
      'audit.stats_queried',
    ],
    includeActions: [],
  },

  // Retention Configuration
  retention: {
    enabled: process.env.AUDIT_RETENTION_ENABLED === 'true',
    defaultRetentionDays: parseInt(process.env.AUDIT_RETENTION_DAYS || '365'),
    criticalRetentionDays: parseInt(
      process.env.AUDIT_CRITICAL_RETENTION_DAYS || '2555'
    ), // 7 years
    lowRetentionDays: parseInt(process.env.AUDIT_LOW_RETENTION_DAYS || '90'),
  },

  // Alerting Configuration
  alerting: {
    enabled: process.env.AUDIT_ALERTING_ENABLED === 'true',
    criticalActions: [
      'user.deleted',
      'tenant.deleted',
      'system.security_alert',
      'auth.account_locked',
      'billing.payment_failed',
    ],
    alertChannels: process.env.AUDIT_ALERT_CHANNELS?.split(',') || ['email'],
    alertThresholds: {
      failedLogins: parseInt(process.env.AUDIT_FAILED_LOGIN_THRESHOLD || '5'),
      errorRate: parseFloat(process.env.AUDIT_ERROR_RATE_THRESHOLD || '0.1'),
      suspiciousActivity: parseInt(
        process.env.AUDIT_SUSPICIOUS_THRESHOLD || '10'
      ),
    },
  },

  // Development Configuration
  development: {
    debug: process.env.AUDIT_DEBUG === 'true',
    mockMode: process.env.AUDIT_MOCK_MODE === 'true',
    logToConsole: process.env.AUDIT_LOG_TO_CONSOLE === 'true',
    skipValidation: process.env.AUDIT_SKIP_VALIDATION === 'true',
  },
};

// Validation function
export function validateAuditConfig() {
  const errors: string[] = [];

  // Only validate Retraced config if using Retraced provider
  if (auditConfig.features.enabled && auditConfig.provider === 'retraced') {
    if (!auditConfig.retraced.apiToken) {
      errors.push(
        'RETRACED_API_TOKEN is required when using Retraced provider'
      );
    }
    if (!auditConfig.retraced.projectId) {
      errors.push(
        'RETRACED_PROJECT_ID is required when using Retraced provider'
      );
    }
  }

  // For prisma/custom providers, no additional validation needed
  if (auditConfig.provider === 'prisma' || auditConfig.provider === 'custom') {
    // Database URL is already validated by Prisma
    return true;
  }

  if (errors.length > 0) {
    logger.warn('Audit configuration issues:', errors);
    return false;
  }

  return true;
}

// Helper functions
export function isAuditEnabled(): boolean {
  // For prisma/custom providers, just check if enabled
  if (auditConfig.provider === 'prisma' || auditConfig.provider === 'custom') {
    return auditConfig.features.enabled;
  }

  // For Retraced, validate config
  return auditConfig.features.enabled && validateAuditConfig();
}

export function shouldLogPath(path: string): boolean {
  if (
    auditConfig.filtering.excludePaths.some((excludePath) =>
      path.startsWith(excludePath)
    )
  ) {
    return false;
  }

  if (auditConfig.filtering.includePaths.length > 0) {
    return auditConfig.filtering.includePaths.some((includePath) =>
      path.startsWith(includePath)
    );
  }

  return true;
}

export function shouldLogAction(action: string): boolean {
  if (auditConfig.filtering.excludeActions.includes(action)) {
    return false;
  }

  if (auditConfig.filtering.includeActions.length > 0) {
    return auditConfig.filtering.includeActions.includes(action);
  }

  return true;
}

export function isSensitiveField(fieldName: string): boolean {
  return (
    auditConfig.security.redactFields.some((field) =>
      fieldName.toLowerCase().includes(field.toLowerCase())
    ) ||
    auditConfig.security.sensitivePatterns.some((pattern) =>
      pattern.test(fieldName)
    )
  );
}

export function getRetentionDays(severity: string): number {
  switch (severity) {
    case 'critical':
      return auditConfig.retention.criticalRetentionDays;
    case 'low':
      return auditConfig.retention.lowRetentionDays;
    default:
      return auditConfig.retention.defaultRetentionDays;
  }
}

export function isCriticalAction(action: string): boolean {
  return auditConfig.alerting.criticalActions.includes(action);
}
