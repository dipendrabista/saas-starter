/**
 * Email Service Configuration
 * 
 * Configuration for email providers and templates.
 * Supports Resend, SendGrid, and SMTP providers.
 */

import { EmailConfig } from './types';

export const emailConfig: EmailConfig = {
  provider: (process.env.EMAIL_PROVIDER as 'resend' | 'sendgrid' | 'smtp') || 'resend',
  apiKey: process.env.EMAIL_API_KEY,
  fromEmail: process.env.EMAIL_FROM || 'noreply@yourapp.com',
  fromName: process.env.EMAIL_FROM_NAME || 'Your App',
  replyTo: process.env.EMAIL_REPLY_TO,
  smtp: process.env.EMAIL_PROVIDER === 'smtp' ? {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASSWORD || '',
    },
  } : undefined,
};

// Email template configurations
export const EMAIL_TEMPLATES = {
  WELCOME: {
    id: 'welcome',
    name: 'Welcome Email',
    subject: 'Welcome to {{tenantName}}!',
    variables: ['userName', 'tenantName', 'loginUrl', 'supportEmail'],
  },
  PASSWORD_RESET: {
    id: 'password-reset',
    name: 'Password Reset',
    subject: 'Reset your password',
    variables: ['userName', 'resetUrl', 'expiresIn'],
  },
  USER_INVITATION: {
    id: 'user-invitation',
    name: 'User Invitation',
    subject: 'You\'ve been invited to join {{tenantName}}',
    variables: ['inviterName', 'tenantName', 'invitationUrl', 'role', 'expiresIn'],
  },
  BILLING_REMINDER: {
    id: 'billing-reminder',
    name: 'Billing Reminder',
    subject: 'Payment reminder for {{planName}}',
    variables: ['userName', 'planName', 'amount', 'dueDate', 'billingUrl'],
  },
  SUBSCRIPTION_CHANGE: {
    id: 'subscription-change',
    name: 'Subscription Change',
    subject: 'Your subscription has been updated',
    variables: ['userName', 'oldPlan', 'newPlan', 'effectiveDate', 'billingUrl'],
  },
} as const;

// Email rate limiting configuration
export const EMAIL_RATE_LIMITS = {
  // Maximum emails per hour per user
  USER_HOURLY_LIMIT: 10,
  // Maximum emails per day per user
  USER_DAILY_LIMIT: 50,
  // Maximum emails per hour globally
  GLOBAL_HOURLY_LIMIT: 1000,
  // Maximum emails per day globally
  GLOBAL_DAILY_LIMIT: 10000,
} as const;

// Email retry configuration
export const EMAIL_RETRY_CONFIG = {
  MAX_ATTEMPTS: 3,
  RETRY_DELAY_MS: 5000, // 5 seconds
  BACKOFF_MULTIPLIER: 2,
} as const;
