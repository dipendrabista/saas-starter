/**
 * Stripe Validation Module
 *
 * Comprehensive validation for all Stripe operations.
 * Copy this file to your new project for robust validation.
 */

import { z } from 'zod';
import type { PlanName } from './types';

// Base validation schemas
export const emailSchema = z.string().email('Invalid email address');
export const priceIdSchema = z.string().min(1, 'Price ID is required');
export const customerIdSchema = z.string().min(1, 'Customer ID is required');
export const subscriptionIdSchema = z.string().min(1, 'Subscription ID is required');
export const paymentMethodIdSchema = z.string().min(1, 'Payment method ID is required');

// Plan validation
export const planNameSchema = z.enum(['FREE', 'PRO', 'ENTERPRISE'] as const);
export const intervalSchema = z.enum(['month', 'year'] as const);

// Checkout session validation
export const createCheckoutSessionSchema = z.object({
  customerId: customerIdSchema,
  priceId: priceIdSchema,
  successUrl: z.string().url('Invalid success URL'),
  cancelUrl: z.string().url('Invalid cancel URL'),
  metadata: z.record(z.string()).optional(),
  trialPeriodDays: z.number().min(0).max(365).optional(),
  allowPromotionCodes: z.boolean().optional(),
});

// Plan switch validation
export const switchPlanSchema = z.object({
  newPriceId: priceIdSchema,
  prorationBehavior: z.enum(['create_prorations', 'none', 'always_invoice']).optional(),
});

// Payment method validation
export const paymentMethodActionSchema = z.object({
  action: z.enum(['set_default', 'detach']),
  paymentMethodId: paymentMethodIdSchema,
  subscriptionId: subscriptionIdSchema.optional(),
});

// Retry payment validation
export const retryPaymentSchema = z.object({
  invoiceId: z.string().min(1, 'Invoice ID is required'),
});

// Subscription update validation
export const subscriptionUpdateSchema = z.object({
  action: z.enum(['cancel', 'reactivate', 'switch_plan', 'update_payment_method']),
  planId: z.string().optional(),
  newPriceId: priceIdSchema.optional(),
  paymentMethodId: paymentMethodIdSchema.optional(),
  prorationBehavior: z.enum(['create_prorations', 'none', 'always_invoice']).optional(),
});

// Webhook validation
export const webhookEventSchema = z.object({
  type: z.string().min(1, 'Event type is required'),
  data: z.object({
    object: z.any(),
  }),
});

// Customer validation
export const customerSchema = z.object({
  email: emailSchema,
  name: z.string().min(1, 'Name is required').max(100, 'Name too long').optional(),
});

// Price validation
export const priceSchema = z.object({
  amount: z.number().min(0, 'Amount must be positive'),
  currency: z.string().length(3, 'Currency must be 3 characters'),
  interval: intervalSchema,
});

// Validation helper functions
export function validatePlanName(planName: string): planName is PlanName {
  return planNameSchema.safeParse(planName).success;
}

export function validateEmail(email: string): boolean {
  return emailSchema.safeParse(email).success;
}

export function validatePriceId(priceId: string): boolean {
  return priceIdSchema.safeParse(priceId).success;
}

export function validateCustomerId(customerId: string): boolean {
  return customerIdSchema.safeParse(customerId).success;
}

export function validateSubscriptionId(subscriptionId: string): boolean {
  return subscriptionIdSchema.safeParse(subscriptionId).success;
}

// Comprehensive validation for checkout session
export function validateCheckoutSession(data: unknown) {
  const result = createCheckoutSessionSchema.safeParse(data);
  if (!result.success) {
    return {
      isValid: false,
      errors: result.error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message,
      })),
    };
  }
  return { isValid: true, data: result.data };
}

// Comprehensive validation for plan switch
export function validatePlanSwitch(data: unknown) {
  const result = switchPlanSchema.safeParse(data);
  if (!result.success) {
    return {
      isValid: false,
      errors: result.error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message,
      })),
    };
  }
  return { isValid: true, data: result.data };
}

// Comprehensive validation for payment method action
export function validatePaymentMethodAction(data: unknown) {
  const result = paymentMethodActionSchema.safeParse(data);
  if (!result.success) {
    return {
      isValid: false,
      errors: result.error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message,
      })),
    };
  }
  return { isValid: true, data: result.data };
}

// Comprehensive validation for retry payment
export function validateRetryPayment(data: unknown) {
  const result = retryPaymentSchema.safeParse(data);
  if (!result.success) {
    return {
      isValid: false,
      errors: result.error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message,
      })),
    };
  }
  return { isValid: true, data: result.data };
}

// Business logic validation
export function validatePlanUpgrade(currentPlan: string, newPlan: string): {
  isValid: boolean;
  error?: string;
} {
  const planHierarchy = ['FREE', 'PRO', 'ENTERPRISE'];
  const currentIndex = planHierarchy.indexOf(currentPlan);
  const newIndex = planHierarchy.indexOf(newPlan);

  if (currentIndex === -1 || newIndex === -1) {
    return { isValid: false, error: 'Invalid plan name' };
  }

  if (currentIndex === newIndex) {
    return { isValid: false, error: 'Cannot switch to the same plan' };
  }

  return { isValid: true };
}

export function validatePaymentMethodRemoval(
  paymentMethods: unknown[],
  paymentMethodId: string
): { isValid: boolean; error?: string } {
  if (paymentMethods.length <= 1) {
    return { isValid: false, error: 'Cannot remove the last payment method' };
  }

  const paymentMethod = paymentMethods.find(pm => pm.id === paymentMethodId);
  if (!paymentMethod) {
    return { isValid: false, error: 'Payment method not found' };
  }

  if (paymentMethod.isDefault) {
    return { isValid: false, error: 'Cannot remove default payment method' };
  }

  return { isValid: true };
}

// Rate limiting validation
export function validateRateLimit(
  userId: string,
  action: string,
  attempts: Map<string, number>,
  maxAttempts: number = 5,
  windowMs: number = 15 * 60 * 1000 // 15 minutes
): { isValid: boolean; error?: string; retryAfter?: number } {
  const key = `${userId}:${action}`;
  const now = Date.now();
  const userAttempts = attempts.get(key) || 0;

  if (userAttempts >= maxAttempts) {
    return {
      isValid: false,
      error: 'Too many attempts. Please try again later.',
      retryAfter: windowMs,
    };
  }

  return { isValid: true };
}

// Sanitization functions
export function sanitizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

export function sanitizeName(name: string): string {
  return name.trim().replace(/[<>]/g, '');
}

export function sanitizeMetadata(metadata: Record<string, string>): Record<string, string> {
  const sanitized: Record<string, string> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (key.length <= 50 && value.length <= 500) {
      sanitized[key] = value.replace(/[<>]/g, '');
    }
  }
  return sanitized;
}

// Error message mapping
export const ERROR_MESSAGES = {
  VALIDATION_FAILED: 'Validation failed. Please check your input.',
  INVALID_PLAN: 'Invalid plan selected.',
  INVALID_PAYMENT_METHOD: 'Invalid payment method.',
  SUBSCRIPTION_NOT_FOUND: 'Subscription not found.',
  CUSTOMER_NOT_FOUND: 'Customer not found.',
  PAYMENT_FAILED: 'Payment failed. Please try again.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  RATE_LIMITED: 'Too many requests. Please try again later.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  SERVER_ERROR: 'Server error. Please try again later.',
} as const;

export type ErrorMessage = keyof typeof ERROR_MESSAGES;
