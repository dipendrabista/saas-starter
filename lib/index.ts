/**
 * Main Export File for All SaaS Modules
 *
 * This file provides easy access to all modules and services
 * for importing into other projects.
 */

// Authentication System
export * from './auth';
export { default as AuthProvider } from './auth/auth-context';
export { useAuth } from './auth/auth-context';

// Audit System
export * from './audit/service';
export * from './audit/types';
export * from './audit/utils';
export { default as AuditDashboard } from '../components/audit/AuditDashboard';

// Stripe Integration
export * from './stripe';
export { default as StripeProvider } from './stripe/client';
export { useStripe } from './stripe/client';

// Email System
export * from './email';
export * from './email-verification';

// Google OAuth
export * from './google-oauth';

// Tenant Management
export * from './tenant';

// Organization Management
export * from './organization';

// Utilities
export * from './utils';

// Database
export { prisma } from './db';

// API Helpers
export * from './api';

// Performance Analytics
export * from './performance/analytics';

// SEO
export * from './seo/metadata';

// CORS
export * from './cors';

// Swagger
export * from './swagger/config';

/**
 * Quick Import Examples:
 *
 * import { audit, AUDIT_EVENTS, AuthProvider, useAuth } from '@your-org/saas-modules';
 * import { StripeProvider, useStripe } from '@your-org/saas-modules';
 * import { Button, Card, Input } from '@your-org/saas-modules';
 */
