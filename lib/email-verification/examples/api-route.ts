/**
 * Email Verification API Route Examples
 *
 * Examples of how to use the email verification API handler
 */

import { createEmailVerificationAPIHandler } from '../api-handler';
import { prisma } from '@/lib/prisma'; // Adjust import path as needed

// Example 1: Basic API Route
export const basicHandler = createEmailVerificationAPIHandler({
  tokenExpiry: 24, // 24 hours
  maxAttempts: 3,
  rateLimitWindow: 15, // 15 minutes
  rateLimitMax: 3,
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',
});

// Example 2: With User Service Integration
export const userServiceHandler = createEmailVerificationAPIHandler({
  tokenExpiry: 24,
  maxAttempts: 3,
  rateLimitWindow: 15,
  rateLimitMax: 3,
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',

  // User service integration
  userService: {
    findByEmail: async (email) => {
      return await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          isVerified: true,
          verificationToken: true,
          verificationExpires: true,
          verificationAttempts: true,
          lastVerificationSent: true,
        },
      });
    },
    updateVerification: async (userId, data) => {
      return await prisma.user.update({
        where: { id: userId },
        data: {
          ...data,
          updatedAt: new Date(),
        },
      });
    },
  },
});

// Example 3: With Custom Event Handlers
export const eventHandlerHandler = createEmailVerificationAPIHandler({
  tokenExpiry: 24,
  maxAttempts: 3,
  rateLimitWindow: 15,
  rateLimitMax: 3,
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',

  // Event handlers
  onUserNotFound: (email) => {
    logger.info(`[EmailVerification] User not found: ${email}`);
    // Log to analytics
    // analytics.track('verification_user_not_found', { email });
  },

  onTokenGenerated: (token, user) => {
    logger.info(`[EmailVerification] Token generated for user: ${user.email}`);
    // Log to audit trail
    // auditLog.log('verification_token_generated', { userId: user.id, email: user.email });
  },

  onEmailSent: (email, user) => {
    logger.info(`[EmailVerification] Verification email sent to: ${email}`);
    // Update user's last verification sent time
    // prisma.user.update({ where: { id: user.id }, data: { lastVerificationSent: new Date() } });
  },

  onVerificationSuccess: (user) => {
    logger.info(`[EmailVerification] User verified: ${user.email}`);
    // Send welcome email
    // sendWelcomeEmail(user.email);
  },

  onVerificationError: (error, user) => {
    logger.error(
      `[EmailVerification] Verification error for ${user.email}:`,
      error
    );
    // Log to error tracking
    // errorTracker.captureException(new Error(`Verification failed: ${error}`), { userId: user.id });
  },
});

// Example 4: With Rate Limiting
export const rateLimitedHandler = createEmailVerificationAPIHandler({
  tokenExpiry: 24,
  maxAttempts: 3,
  rateLimitWindow: 15, // 15 minutes
  rateLimitMax: 3, // Max 3 attempts per window
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',

  onRateLimitExceeded: (email, attempts) => {
    logger.info(
      `[EmailVerification] Rate limit exceeded for ${email}: ${attempts} attempts`
    );
    // Log to security monitoring
    // securityMonitor.alert('verification_rate_limit_exceeded', { email, attempts });
  },
});

// Example 5: With Custom Email Template
export const customTemplateHandler = createEmailVerificationAPIHandler({
  tokenExpiry: 24,
  maxAttempts: 3,
  rateLimitWindow: 15,
  rateLimitMax: 3,
  emailTemplate: `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Verify Your Email</title>
    </head>
    <body>
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <h1 style="color: #333;">Welcome to {{appName}}!</h1>
        <p>Thank you for signing up. Please verify your email address by clicking the link below:</p>
        <a href="{{verificationLink}}" style="display: inline-block; background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
          Verify Email Address
        </a>
        <p>This link will expire in {{expiryHours}} hours.</p>
        <p>If you didn't create an account, please ignore this email.</p>
        <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #666; font-size: 12px;">
          This email was sent from {{appName}}. If you have any questions, please contact support.
        </p>
      </div>
    </body>
    </html>
  `,
  emailSubject: 'Welcome! Please verify your email address',
});

// Example 6: With CORS Support
export const corsHandler = createEmailVerificationAPIHandler({
  tokenExpiry: 24,
  maxAttempts: 3,
  rateLimitWindow: 15,
  rateLimitMax: 3,
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',

  // CORS configuration
  cors: {
    origin: ['http://localhost:3000', 'https://yourapp.com'],
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  },
});

// Example 7: With Audit Logging
export const auditLoggingHandler = createEmailVerificationAPIHandler({
  tokenExpiry: 24,
  maxAttempts: 3,
  rateLimitWindow: 15,
  rateLimitMax: 3,
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',

  // Audit logging
  onAuditLog: (action, data) => {
    logger.info(`[Audit] ${action}:`, data);
    // Log to audit system
    // auditSystem.log(action, data);
  },
});

// Example 8: With Custom Token Generation
export const customTokenHandler = createEmailVerificationAPIHandler({
  tokenExpiry: 24,
  maxAttempts: 3,
  rateLimitWindow: 15,
  rateLimitMax: 3,
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',

  // Custom token generation
  generateToken: () => {
    // Custom token format: prefix + timestamp + random
    const prefix = 'EV_';
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 15);
    return `${prefix}${timestamp}_${random}`;
  },
});

// Example 9: With Environment-Specific Configuration
export const environmentHandler = createEmailVerificationAPIHandler({
  tokenExpiry: parseInt(process.env.EMAIL_VERIFICATION_TOKEN_EXPIRY || '24'),
  maxAttempts: parseInt(process.env.EMAIL_VERIFICATION_MAX_ATTEMPTS || '3'),
  rateLimitWindow: parseInt(
    process.env.EMAIL_VERIFICATION_RATE_LIMIT_WINDOW || '15'
  ),
  rateLimitMax: parseInt(process.env.EMAIL_VERIFICATION_RATE_LIMIT_MAX || '3'),
  emailTemplate:
    process.env.EMAIL_VERIFICATION_TEMPLATE || 'verification-email',
  emailSubject:
    process.env.EMAIL_VERIFICATION_SUBJECT || 'Verify Your Email Address',

  // Environment-specific settings
  debug: process.env.NODE_ENV === 'development',
  onDebug: (message, data) => {
    if (process.env.NODE_ENV === 'development') {
      logger.info(`[EmailVerification] ${message}`, data);
    }
  },
});

// Example 10: Complete Production Handler
export const productionHandler = createEmailVerificationAPIHandler({
  // Configuration
  tokenExpiry: 24,
  maxAttempts: 3,
  rateLimitWindow: 15,
  rateLimitMax: 3,
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',

  // User service
  userService: {
    findByEmail: async (email) => {
      return await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          isVerified: true,
          verificationToken: true,
          verificationExpires: true,
          verificationAttempts: true,
          lastVerificationSent: true,
        },
      });
    },
    updateVerification: async (userId, data) => {
      return await prisma.user.update({
        where: { id: userId },
        data: {
          ...data,
          updatedAt: new Date(),
        },
      });
    },
  },

  // Event handlers
  onUserNotFound: (email) => {
    logger.info(`[EmailVerification] User not found: ${email}`);
  },

  onTokenGenerated: (token, user) => {
    logger.info(`[EmailVerification] Token generated for user: ${user.email}`);
  },

  onEmailSent: (email, user) => {
    logger.info(`[EmailVerification] Verification email sent to: ${email}`);
  },

  onVerificationSuccess: (user) => {
    logger.info(`[EmailVerification] User verified: ${user.email}`);
  },

  onVerificationError: (error, user) => {
    logger.error(
      `[EmailVerification] Verification error for ${user.email}:`,
      error
    );
  },

  onRateLimitExceeded: (email, attempts) => {
    logger.info(
      `[EmailVerification] Rate limit exceeded for ${email}: ${attempts} attempts`
    );
  },

  // CORS
  cors: {
    origin:
      process.env.NODE_ENV === 'production'
        ? ['https://yourapp.com']
        : ['http://localhost:3000'],
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  },

  // Debug
  debug: process.env.NODE_ENV === 'development',
  onDebug: (message, data) => {
    if (process.env.NODE_ENV === 'development') {
      logger.info(`[EmailVerification] ${message}`, data);
    }
  },
});

// Example 11: Next.js API Route Usage
// app/api/auth/verify-email/route.ts
export { productionHandler as GET, productionHandler as POST };

// Example 12: Express.js Usage
// app.js
import express from 'express';
import { productionHandler } from './api-route';
import { logger } from '@/lib/logger';

const app = express();

// Convert Next.js handler to Express middleware
app.use('/api/auth/verify-email', async (req, res) => {
  const response = await productionHandler(req);
  res.status(response.status).json(await response.json());
});

// Example 13: Custom Error Handling
export const customErrorHandler = createEmailVerificationAPIHandler({
  tokenExpiry: 24,
  maxAttempts: 3,
  rateLimitWindow: 15,
  rateLimitMax: 3,
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',

  onError: (error, context) => {
    logger.error(`[EmailVerification] Error in ${context}:`, error as Error);

    // Custom error handling
    if (error.message.includes('SMTP')) {
      // Handle SMTP errors
      logger.error('SMTP configuration issue');
    } else if (error.message.includes('database')) {
      // Handle database errors
      logger.error('Database connection issue');
    } else {
      // Handle other errors
      logger.error('Unexpected error:', error as Error);
    }
  },
});

// Example 14: With Metrics and Monitoring
export const metricsHandler = createEmailVerificationAPIHandler({
  tokenExpiry: 24,
  maxAttempts: 3,
  rateLimitWindow: 15,
  rateLimitMax: 3,
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',

  onMetrics: (metric, value, tags) => {
    logger.info(`[Metrics] ${metric}: ${value}`, tags);
    // Send to metrics system
    // metrics.increment(metric, value, tags);
  },
});

// Example 15: With Custom Validation
export const customValidationHandler = createEmailVerificationAPIHandler({
  tokenExpiry: 24,
  maxAttempts: 3,
  rateLimitWindow: 15,
  rateLimitMax: 3,
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',

  // Custom validation
  validateEmail: (email) => {
    // Custom email validation logic
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }

    // Check against blacklist
    const blacklistedDomains = ['tempmail.com', '10minutemail.com'];
    const domain = email.split('@')[1];
    if (blacklistedDomains.includes(domain)) {
      throw new Error('Email domain not allowed');
    }

    return true;
  },
});
