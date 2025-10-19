import { logger } from '@/lib/logger';
/**
 * Centralized Logging Utility
 * 
 * Provides structured logging with different levels and proper formatting.
 * In production, logs are sent to external services or filtered based on level.
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, any>;
  error?: Error;
}

class Logger {
  private logLevel: LogLevel;
  private isDevelopment: boolean;

  constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development';
    this.logLevel = this.isDevelopment ? LogLevel.DEBUG : LogLevel.INFO;
  }

  private formatMessage(level: LogLevel, message: string, context?: Record<string, any>, error?: Error): string {
    const timestamp = new Date().toISOString();
    const levelName = LogLevel[level];
    
    let formattedMessage = `[${timestamp}] ${levelName}: ${message}`;
    
    if (context && Object.keys(context).length > 0) {
      formattedMessage += ` | Context: ${JSON.stringify(context)}`;
    }
    
    if (error) {
      formattedMessage += ` | Error: ${error.message}`;
      if (error.stack) {
        formattedMessage += ` | Stack: ${error.stack}`;
      }
    }
    
    return formattedMessage;
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.logLevel;
  }

  private log(level: LogLevel, message: string, context?: Record<string, any>, error?: Error): void {
    if (!this.shouldLog(level)) {
      return;
    }

    const formattedMessage = this.formatMessage(level, message, context, error);
    
    // In development, use console methods
    if (this.isDevelopment) {
      switch (level) {
        case LogLevel.DEBUG:
          logger.debug(formattedMessage);
          break;
        case LogLevel.INFO:
          logger.info(formattedMessage);
          break;
        case LogLevel.WARN:
          logger.warn(formattedMessage);
          break;
        case LogLevel.ERROR:
          logger.error(formattedMessage);
          break;
      }
    } else {
      // In production, you might want to send to external logging service
      // For now, we'll still use console but with structured format
      switch (level) {
        case LogLevel.ERROR:
          logger.error(formattedMessage);
          break;
        case LogLevel.WARN:
          logger.warn(formattedMessage);
          break;
        default:
          // In production, only log errors and warnings to console
          break;
      }
    }
  }

  debug(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  info(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.INFO, message, context);
  }

  warn(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.WARN, message, context);
  }

  error(message: string, error?: Error, context?: Record<string, any>): void {
    this.log(LogLevel.ERROR, message, context, error);
  }

  // Convenience methods for common patterns
  apiError(endpoint: string, error: Error, context?: Record<string, any>): void {
    this.error(`API Error in ${endpoint}`, error, { endpoint, ...context });
  }

  authError(action: string, error: Error, context?: Record<string, any>): void {
    this.error(`Authentication Error in ${action}`, error, { action, ...context });
  }

  dbError(operation: string, error: Error, context?: Record<string, any>): void {
    this.error(`Database Error in ${operation}`, error, { operation, ...context });
  }

  performance(operation: string, duration: number, context?: Record<string, any>): void {
    this.info(`Performance: ${operation} took ${duration}ms`, { operation, duration, ...context });
  }
}

// Export singleton instance
export const logger = new Logger();

// Export types for use in other files
export type { LogEntry };
