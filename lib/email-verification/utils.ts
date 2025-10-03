/**
 * Email Verification Utilities
 *
 * Secure token generation, validation, and utility functions
 */

import crypto from 'crypto';
import {
  EmailVerificationConfig,
  EmailVerificationConfigValidation,
  EmailVerificationToken,
  RateLimitInfo,
  EmailVerificationStats,
} from './types';

/**
 * Default email verification configuration
 */
export const DEFAULT_EMAIL_VERIFICATION_CONFIG: EmailVerificationConfig = {
  tokenExpiryHours: 24,
  maxResendAttempts: 5,
  resendCooldownMinutes: 5,
  tokenLength: 64,
  baseUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
};

/**
 * Email Verification Utility Functions
 */
export const EmailVerificationUtils = {
  /**
   * Generate a cryptographically secure random token
   */
  generateSecureToken: (length: number = 64): string => {
    return crypto.randomBytes(length).toString('hex');
  },

  /**
   * Generate a verification token with expiry
   */
  generateVerificationToken: (
    userId: string,
    email: string,
    config: EmailVerificationConfig
  ): Partial<EmailVerificationToken> => {
    const token = EmailVerificationUtils.generateSecureToken(
      config.tokenLength
    );
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + config.tokenExpiryHours);

    return {
      userId,
      email,
      token,
      expiresAt,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  },

  /**
   * Validate verification token
   */
  validateToken: (
    token: EmailVerificationToken
  ): { isValid: boolean; error?: string } => {
    // Check if token exists
    if (!token) {
      return { isValid: false, error: 'Token not found' };
    }

    // Check if token is already used
    if (token.usedAt) {
      return { isValid: false, error: 'Token has already been used' };
    }

    // Check if token is expired
    if (new Date() > token.expiresAt) {
      return { isValid: false, error: 'Token has expired' };
    }

    return { isValid: true };
  },

  /**
   * Generate verification URL
   */
  generateVerificationUrl: (token: string, baseUrl: string): string => {
    return `${baseUrl}/auth/verify-email?token=${token}`;
  },

  /**
   * Extract token from URL
   */
  extractTokenFromUrl: (url: string): string | null => {
    try {
      const urlObj = new URL(url);
      return urlObj.searchParams.get('token');
    } catch {
      return null;
    }
  },

  /**
   * Check if email format is valid
   */
  isValidEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Sanitize email address
   */
  sanitizeEmail: (email: string): string => {
    return email.toLowerCase().trim();
  },

  /**
   * Generate rate limit key
   */
  generateRateLimitKey: (email: string, action: string): string => {
    return `email_verification:${action}:${email}`;
  },

  /**
   * Check rate limit
   */
  checkRateLimit: (
    rateLimitInfo: RateLimitInfo,
    maxAttempts: number,
    cooldownMinutes: number
  ): {
    isAllowed: boolean;
    error?: string;
    retryAfter?: number;
  } => {
    const now = new Date();

    // Check if currently blocked
    if (
      rateLimitInfo.isBlocked &&
      rateLimitInfo.blockUntil &&
      now < rateLimitInfo.blockUntil
    ) {
      const retryAfter = Math.ceil(
        (rateLimitInfo.blockUntil.getTime() - now.getTime()) / 1000
      );
      return {
        isAllowed: false,
        error: 'Too many attempts. Please try again later.',
        retryAfter,
      };
    }

    // Check if max attempts reached
    if (rateLimitInfo.attempts >= maxAttempts) {
      const lastAttempt = new Date(rateLimitInfo.lastAttempt);
      const cooldownEnd = new Date(
        lastAttempt.getTime() + cooldownMinutes * 60 * 1000
      );

      if (now < cooldownEnd) {
        const retryAfter = Math.ceil(
          (cooldownEnd.getTime() - now.getTime()) / 1000
        );
        return {
          isAllowed: false,
          error: 'Too many attempts. Please wait before trying again.',
          retryAfter,
        };
      }
    }

    return { isAllowed: true };
  },

  /**
   * Update rate limit info
   */
  updateRateLimitInfo: (
    rateLimitInfo: RateLimitInfo,
    maxAttempts: number,
    cooldownMinutes: number
  ): RateLimitInfo => {
    const now = new Date();
    const newAttempts = rateLimitInfo.attempts + 1;

    // Reset attempts if cooldown period has passed
    const lastAttempt = new Date(rateLimitInfo.lastAttempt);
    const cooldownEnd = new Date(
      lastAttempt.getTime() + cooldownMinutes * 60 * 1000
    );

    if (now > cooldownEnd) {
      return {
        attempts: 1,
        lastAttempt: now,
        isBlocked: false,
      };
    }

    // Check if should be blocked
    const shouldBlock = newAttempts >= maxAttempts;
    const blockUntil = shouldBlock
      ? new Date(now.getTime() + cooldownMinutes * 60 * 1000)
      : undefined;

    return {
      attempts: newAttempts,
      lastAttempt: now,
      isBlocked: shouldBlock,
      blockUntil,
    };
  },

  /**
   * Calculate time remaining until next allowed attempt
   */
  getTimeUntilNextAttempt: (
    rateLimitInfo: RateLimitInfo,
    cooldownMinutes: number
  ): number => {
    if (!rateLimitInfo.isBlocked) {
      const lastAttempt = new Date(rateLimitInfo.lastAttempt);
      const cooldownEnd = new Date(
        lastAttempt.getTime() + cooldownMinutes * 60 * 1000
      );
      const now = new Date();

      if (now < cooldownEnd) {
        return Math.ceil((cooldownEnd.getTime() - now.getTime()) / 1000);
      }
    }

    return 0;
  },

  /**
   * Format time remaining in human readable format
   */
  formatTimeRemaining: (seconds: number): string => {
    if (seconds <= 0) return 'now';

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    }

    return `${remainingSeconds}s`;
  },

  /**
   * Generate email verification stats
   */
  generateStats: (tokens: EmailVerificationToken[]): EmailVerificationStats => {
    const now = new Date();
    const totalSent = tokens.length;
    const totalVerified = tokens.filter((t) => t.usedAt).length;
    const totalExpired = tokens.filter(
      (t) => !t.usedAt && t.expiresAt < now
    ).length;
    const totalFailed = totalSent - totalVerified - totalExpired;

    const lastSentAt =
      tokens.length > 0
        ? new Date(Math.max(...tokens.map((t) => t.createdAt.getTime())))
        : undefined;
    const lastVerifiedAt =
      tokens.filter((t) => t.usedAt).length > 0
        ? new Date(
            Math.max(
              ...tokens.filter((t) => t.usedAt).map((t) => t.usedAt!.getTime())
            )
          )
        : undefined;

    return {
      totalSent,
      totalVerified,
      totalExpired,
      totalFailed,
      lastSentAt,
      lastVerifiedAt,
    };
  },

  /**
   * Validate email verification configuration
   */
  validateConfig: (
    config: Partial<EmailVerificationConfig>
  ): EmailVerificationConfigValidation => {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate token expiry
    if (config.tokenExpiryHours !== undefined) {
      if (config.tokenExpiryHours <= 0) {
        errors.push('Token expiry hours must be greater than 0');
      } else if (config.tokenExpiryHours > 168) {
        // 7 days
        warnings.push('Token expiry is longer than 7 days');
      }
    }

    // Validate max resend attempts
    if (config.maxResendAttempts !== undefined) {
      if (config.maxResendAttempts <= 0) {
        errors.push('Max resend attempts must be greater than 0');
      } else if (config.maxResendAttempts > 10) {
        warnings.push('Max resend attempts is quite high');
      }
    }

    // Validate resend cooldown
    if (config.resendCooldownMinutes !== undefined) {
      if (config.resendCooldownMinutes < 1) {
        errors.push('Resend cooldown must be at least 1 minute');
      }
    }

    // Validate token length
    if (config.tokenLength !== undefined) {
      if (config.tokenLength < 32) {
        errors.push('Token length should be at least 32 characters');
      } else if (config.tokenLength > 128) {
        warnings.push('Token length is quite long');
      }
    }

    // Validate base URL
    if (config.baseUrl) {
      try {
        new URL(config.baseUrl);
      } catch {
        errors.push('Base URL is not a valid URL');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  },

  /**
   * Create configuration from environment variables
   */
  createConfigFromEnv: (): EmailVerificationConfig => {
    return {
      tokenExpiryHours: parseInt(
        process.env.EMAIL_VERIFICATION_EXPIRY_HOURS || '24'
      ),
      maxResendAttempts: parseInt(
        process.env.EMAIL_VERIFICATION_MAX_RESEND || '5'
      ),
      resendCooldownMinutes: parseInt(
        process.env.EMAIL_VERIFICATION_COOLDOWN_MINUTES || '5'
      ),
      tokenLength: 64,
      baseUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    };
  },

  /**
   * Hash sensitive data for logging
   */
  hashForLogging: (data: string): string => {
    return crypto
      .createHash('sha256')
      .update(data)
      .digest('hex')
      .substring(0, 8);
  },

  /**
   * Generate unique verification ID
   */
  generateVerificationId: (): string => {
    return crypto.randomUUID();
  },

  /**
   * Check if token is about to expire (within 1 hour)
   */
  isTokenExpiringSoon: (token: EmailVerificationToken): boolean => {
    const oneHourFromNow = new Date();
    oneHourFromNow.setHours(oneHourFromNow.getHours() + 1);

    return token.expiresAt < oneHourFromNow && token.expiresAt > new Date();
  },

  /**
   * Get token expiry status
   */
  getTokenExpiryStatus: (
    token: EmailVerificationToken
  ): 'valid' | 'expiring' | 'expired' => {
    const now = new Date();
    const oneHourFromNow = new Date();
    oneHourFromNow.setHours(oneHourFromNow.getHours() + 1);

    if (token.expiresAt < now) {
      return 'expired';
    } else if (token.expiresAt < oneHourFromNow) {
      return 'expiring';
    } else {
      return 'valid';
    }
  },

  /**
   * Calculate time until token expires
   */
  getTimeUntilExpiry: (token: EmailVerificationToken): number => {
    const now = new Date();
    const timeUntilExpiry = token.expiresAt.getTime() - now.getTime();
    return Math.max(0, Math.ceil(timeUntilExpiry / 1000));
  },

  /**
   * Format token expiry time
   */
  formatTokenExpiry: (token: EmailVerificationToken): string => {
    const seconds = EmailVerificationUtils.getTimeUntilExpiry(token);

    if (seconds <= 0) {
      return 'Expired';
    }

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    } else {
      return `${remainingSeconds}s`;
    }
  },
};

export default EmailVerificationUtils;
