/**
 * Stripe Types Module
 *
 * This module contains TypeScript types and interfaces for Stripe integration.
 * Copy this file to your new project for type safety.
 */

export interface Subscription {
  id: string;
  userId: string;
  planId?: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  stripePriceId?: string;
  stripeCurrentPeriodEnd?: string;
  plan: string;
  status: string;
  trialEndsAt?: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
  planDetails?: PlanDetails;
}

export interface PlanDetails {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  interval: string;
  stripePriceId?: string;
  stripeProductId?: string;
  features?: string;
  maxUsers?: number;
  maxStorage?: number;
  isActive: boolean;
  isPopular: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCheckoutSessionParams {
  customerId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
  trialPeriodDays?: number;
  allowPromotionCodes?: boolean;
}

export interface CreateBillingPortalParams {
  customerId: string;
  returnUrl: string;
}

export interface SubscriptionUpdateParams {
  action: 'cancel' | 'reactivate' | 'switch_plan' | 'update_payment_method';
  planId?: string;
  newPriceId?: string;
  paymentMethodId?: string;
  prorationBehavior?: 'create_prorations' | 'none' | 'always_invoice';
}

export interface WebhookEvent {
  type: string;
  data: {
    object: unknown;
  };
}

// Stripe-specific types
export type StripeSubscriptionStatus =
  | 'active'
  | 'canceled'
  | 'incomplete'
  | 'incomplete_expired'
  | 'past_due'
  | 'trialing'
  | 'unpaid';

export type PlanName = 'FREE' | 'PRO' | 'ENTERPRISE';

export type SubscriptionAction =
  | 'cancel'
  | 'reactivate'
  | 'upgrade'
  | 'downgrade'
  | 'switch_plan'
  | 'update_payment_method'
  | 'retry_payment';

export interface PaymentMethod {
  id: string;
  type: string;
  card?: {
    brand: string;
    last4: string;
    exp_month: number;
    exp_year: number;
  };
  isDefault: boolean;
}

export interface PlanSwitchPreview {
  currentPlan: string;
  newPlan: string;
  prorationAmount: number;
  nextBillingDate: string;
  savings?: number;
}
