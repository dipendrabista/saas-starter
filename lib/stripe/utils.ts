/**
 * Stripe Utility Functions Module
 *
 * This module contains reusable utility functions for Stripe operations.
 * Copy this file to your new project for common Stripe operations.
 */

import { stripe } from './client';
import { STRIPE_CONFIG, getPlanFromPriceId } from './config';
import type {
  CreateCheckoutSessionParams,
  CreateBillingPortalParams,
} from './types';

/**
 * Create a new Stripe customer
 */
export async function createStripeCustomer(email: string, name?: string) {
  if (!stripe) {
    throw new Error('Stripe is not configured. Please set STRIPE_SECRET_KEY in your environment variables.');
  }
  
  return await stripe.customers.create({
    email,
    name,
    metadata: {
      source: 'saas-starter',
    },
  });
}

/**
 * Create a Stripe checkout session for subscription
 */
export async function createCheckoutSession({
  customerId,
  priceId,
  successUrl,
  cancelUrl,
  metadata = {},
}: CreateCheckoutSessionParams) {
  return await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card', 'paypal', 'apple_pay', 'google_pay'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    mode: 'subscription',
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata,
    subscription_data: {
      metadata,
    },
    allow_promotion_codes: true, // Enable coupon codes
    billing_address_collection: 'required',
    tax_id_collection: {
      enabled: true,
    },
  });
}

/**
 * Create a Stripe billing portal session
 */
export async function createBillingPortalSession({
  customerId,
  returnUrl,
}: CreateBillingPortalParams) {
  ensureStripeConfigured();
  
  return await stripe!.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });
}

/**
 * Cancel a subscription at period end
 */
export async function cancelSubscription(subscriptionId: string) {
  ensureStripeConfigured();
  
  return await stripe!.subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  });
}

/**
 * Reactivate a subscription
 */
export async function reactivateSubscription(subscriptionId: string) {
  ensureStripeConfigured();
  
  return await stripe!.subscriptions.update(subscriptionId, {
    cancel_at_period_end: false,
  });
}

/**
 * Get subscription details from Stripe
 */
export async function getSubscription(subscriptionId: string) {
  ensureStripeConfigured();
  
  return await stripe!.subscriptions.retrieve(subscriptionId);
}

/**
 * Get customer details from Stripe
 */
export async function getCustomer(customerId: string) {
  ensureStripeConfigured();
  
  return await stripe!.customers.retrieve(customerId);
}

/**
 * Update customer details
 */
export async function updateCustomer(customerId: string, data: any) {
  ensureStripeConfigured();
  
  return await stripe!.customers.update(customerId, data);
}

/**
 * Create a payment intent (for one-time payments)
 */
export async function createPaymentIntent(
  amount: number,
  currency: string = 'usd',
  customerId?: string
) {
  ensureStripeConfigured();
  
  return await stripe!.paymentIntents.create({
    amount: amount * 100, // Convert to cents
    currency,
    customer: customerId,
    metadata: {
      source: 'saas-starter',
    },
  });
}

/**
 * Verify webhook signature
 */
export function verifyWebhookSignature(
  body: string,
  signature: string,
  secret: string
) {
  ensureStripeConfigured();
  
  return stripe!.webhooks.constructEvent(body, signature, secret);
}

/**
 * Format price for display
 */
export function formatPrice(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Get plan features as array
 */
export function getPlanFeatures(planName: string): string[] {
  const features: Record<string, string[]> = {
    FREE: [
      'Up to 5 projects',
      'Basic support',
      '1GB storage',
      'Standard templates',
    ],
    PRO: [
      'Unlimited projects',
      'Priority support',
      '50GB storage',
      'Premium templates',
      'Advanced analytics',
      'Team collaboration (up to 5 users)',
    ],
    ENTERPRISE: [
      'Everything in Pro',
      'Unlimited storage',
      'Custom integrations',
      'Dedicated support',
      'Advanced security',
      'Custom branding',
      'Unlimited users',
    ],
  };
  return features[planName] || [];
}

/**
 * Get plan price
 */
export function getPlanPrice(planName: string): number {
  const prices: Record<string, number> = {
    FREE: 0,
    PRO: 29,
    ENTERPRISE: 99,
  };
  return prices[planName] || 0;
}

/**
 * Check if user can access feature based on plan
 */
export function canAccessFeature(
  userPlan: string,
  requiredPlan: string,
  feature: string
): boolean {
  const planHierarchy = ['FREE', 'PRO', 'ENTERPRISE'];
  const userPlanIndex = planHierarchy.indexOf(userPlan);
  const requiredPlanIndex = planHierarchy.indexOf(requiredPlan);

  return userPlanIndex >= requiredPlanIndex;
}

/**
 * Switch subscription to a different plan with proration
 */
export async function switchSubscriptionPlan(
  subscriptionId: string,
  newPriceId: string,
  prorationBehavior:
    | 'create_prorations'
    | 'none'
    | 'always_invoice' = 'create_prorations'
) {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);

  ensureStripeConfigured();
  
  return await stripe!.subscriptions.update(subscriptionId, {
    items: [
      {
        id: subscription.items.data[0].id,
        price: newPriceId,
      },
    ],
    proration_behavior: prorationBehavior,
    billing_cycle_anchor: 'unchanged',
  });
}

/**
 * Retry failed payment
 */
export async function retryFailedPayment(invoiceId: string) {
  ensureStripeConfigured();
  
  return await stripe!.invoices.pay(invoiceId);
}

/**
 * Get upcoming invoice for plan switch preview
 */
export async function getUpcomingInvoice(
  customerId: string,
  newPriceId: string
) {
  ensureStripeConfigured();
  
  return await stripe!.invoices.retrieveUpcoming({
    customer: customerId,
    subscription_items: [
      {
        price: newPriceId,
        quantity: 1,
      },
    ],
  });
}

/**
 * Create subscription with trial period
 */
export async function createSubscriptionWithTrial({
  customerId,
  priceId,
  trialPeriodDays = 14,
  metadata = {},
}: {
  customerId: string;
  priceId: string;
  trialPeriodDays?: number;
  metadata?: Record<string, string>;
}) {
  ensureStripeConfigured();
  
  return await stripe!.subscriptions.create({
    customer: customerId,
    items: [{ price: priceId }],
    trial_period_days: trialPeriodDays,
    metadata,
  });
}

/**
 * Update payment method for subscription
 */
export async function updateSubscriptionPaymentMethod(
  subscriptionId: string,
  paymentMethodId: string
) {
  ensureStripeConfigured();
  
  return await stripe!.subscriptions.update(subscriptionId, {
    default_payment_method: paymentMethodId,
  });
}

/**
 * Get customer's payment methods
 */
export async function getCustomerPaymentMethods(customerId: string) {
  ensureStripeConfigured();
  
  return await stripe!.paymentMethods.list({
    customer: customerId,
    type: 'card',
  });
}

/**
 * Detach payment method
 */
export async function detachPaymentMethod(paymentMethodId: string) {
  ensureStripeConfigured();
  
  return await stripe!.paymentMethods.detach(paymentMethodId);
}
