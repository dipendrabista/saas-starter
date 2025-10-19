import { logger } from '@/lib/logger';
/**
 * Free Audit System Configuration
 * 
 * This configuration provides free audit logging without external services
 */

export const freeAuditConfig = {
  // Storage Options
  storage: {
    type: process.env.AUDIT_STORAGE_TYPE || 'database', // 'database', 'file', 'console'
    maxEntries: parseInt(process.env.AUDIT_MAX_ENTRIES || '10000'),
    retentionDays: parseInt(process.env.AUDIT_RETENTION_DAYS || '90'),
  },

  // Database Configuration (if using database storage)
  database: {
    tableName: 'audit_logs',
    batchSize: parseInt(process.env.AUDIT_BATCH_SIZE || '100'),
    flushInterval: parseInt(process.env.AUDIT_FLUSH_INTERVAL || '5000'),
  },

  // File Configuration (if using file storage)
  file: {
    directory: process.env.AUDIT_LOG_DIR || './logs/audit',
    maxFileSize: process.env.AUDIT_MAX_FILE_SIZE || '10MB',
    maxFiles: parseInt(process.env.AUDIT_MAX_FILES || '5'),
    format: process.env.AUDIT_LOG_FORMAT || 'json', // 'json', 'text'
  },

  // Feature Flags
  features: {
    enabled: process.env.ENABLE_AUDIT_LOGGING === 'true',
    logRequests: process.env.AUDIT_LOG_REQUESTS === 'true',
    logResponses: process.env.AUDIT_LOG_RESPONSES === 'false',
    logErrors: process.env.AUDIT_LOG_ERRORS === 'true',
    logUserInteractions: process.env.AUDIT_LOG_INTERACTIONS === 'true',
  },

  // Logging Configuration
  logging: {
    level: process.env.AUDIT_LOG_LEVEL || 'info',
    maxRetries: parseInt(process.env.AUDIT_MAX_RETRIES || '3'),
    retryDelay: parseInt(process.env.AUDIT_RETRY_DELAY || '1000'),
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

  // Development Configuration
  development: {
    debug: process.env.AUDIT_DEBUG === 'true',
    mockMode: process.env.AUDIT_MOCK_MODE === 'true',
    logToConsole: process.env.AUDIT_LOG_TO_CONSOLE === 'true',
    skipValidation: process.env.AUDIT_SKIP_VALIDATION === 'true',
  },
};

// Validation function
export function validateFreeAuditConfig() {
  const errors: string[] = [];

  if (freeAuditConfig.features.enabled) {
    if (freeAuditConfig.storage.type === 'database') {
      // Check if database is configured
      if (!process.env.DATABASE_URL) {
        errors.push('DATABASE_URL is required for database audit storage');
      }
    }
    
    if (freeAuditConfig.storage.type === 'file') {
      // Check if log directory is writable
      // This would be checked at runtime
    }
  }

  if (errors.length > 0) {
    logger.warn('Free audit configuration issues:', errors);
    return false;
  }

  return true;
}

// Helper functions
export function isFreeAuditEnabled(): boolean {
  return freeAuditConfig.features.enabled && validateFreeAuditConfig();
}

export function shouldLogPath(path: string): boolean {
  if (
    freeAuditConfig.filtering.excludePaths.some((excludePath) =>
      path.startsWith(excludePath)
    )
  ) {
    return false;
  }

  if (freeAuditConfig.filtering.includePaths.length > 0) {
    return freeAuditConfig.filtering.includePaths.some((includePath) =>
      path.startsWith(includePath)
    );
  }

  return true;
}

export function shouldLogAction(action: string): boolean {
  if (freeAuditConfig.filtering.excludeActions.includes(action)) {
    return false;
  }

  if (freeAuditConfig.filtering.includeActions.length > 0) {
    return freeAuditConfig.filtering.includeActions.includes(action);
  }

  return true;
}

export function isSensitiveField(fieldName: string): boolean {
  return (
    freeAuditConfig.security.redactFields.some((field) =>
      fieldName.toLowerCase().includes(field.toLowerCase())
    ) ||
    freeAuditConfig.security.sensitivePatterns.some((pattern) =>
      pattern.test(fieldName)
    )
  );
}
