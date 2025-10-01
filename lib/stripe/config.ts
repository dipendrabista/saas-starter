/**
 * Stripe Configuration Module
 *
 * This module contains all Stripe-related configuration and constants.
 * Copy this file to your new project and update the values as needed.
 */

export const STRIPE_CONFIG = {
  // Test mode price IDs - replace with your actual Stripe price IDs
  PRICES: {
    FREE: null,
    PRO_MONTHLY: 'price_test_pro_monthly', // Replace with actual price ID
    PRO_YEARLY: 'price_test_pro_yearly', // Replace with actual price ID
    ENTERPRISE_MONTHLY: 'price_test_enterprise_monthly', // Replace with actual price ID
    ENTERPRISE_YEARLY: 'price_test_enterprise_yearly', // Replace with actual price ID
  },

  // Payment methods configuration
  PAYMENT_METHODS: {
    CARD: 'card',
    PAYPAL: 'paypal',
    APPLE_PAY: 'apple_pay',
    GOOGLE_PAY: 'google_pay',
    BANK_TRANSFER: 'us_bank_account',
  },

  // Webhook configuration
  WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || '',

  // Redirect URLs
  SUCCESS_URL: `${process.env.NEXTAUTH_URL}/dashboard?success=true`,
  CANCEL_URL: `${process.env.NEXTAUTH_URL}/pricing?canceled=true`,

  // API version
  API_VERSION: '2024-06-20' as const,

  // Annual discount percentage
  ANNUAL_DISCOUNT_PERCENTAGE: 20, // 20% discount for annual plans
};

export const PLAN_CONFIG = {
  FREE: {
    name: 'Free',
    price: 0,
    annualPrice: 0,
    interval: 'month',
    features: [
      'Up to 5 projects',
      'Basic support',
      '1GB storage',
      'Standard templates',
    ],
    limits: {
      projects: 5,
      storage: 1, // GB
      users: 1,
    },
  },
  PRO: {
    name: 'Pro',
    price: 29,
    annualPrice: 278, // 20% discount: (29 * 12) * 0.8 = 278.4
    interval: 'month',
    features: [
      'Unlimited projects',
      'Priority support',
      '50GB storage',
      'Premium templates',
      'Advanced analytics',
      'Team collaboration',
    ],
    limits: {
      projects: -1, // unlimited
      storage: 50, // GB
      users: 5,
    },
  },
  ENTERPRISE: {
    name: 'Enterprise',
    price: 99,
    annualPrice: 950, // 20% discount: (99 * 12) * 0.8 = 950.4
    interval: 'month',
    features: [
      'Everything in Pro',
      'Unlimited storage',
      'Custom integrations',
      'Dedicated support',
      'Advanced security',
      'Custom branding',
    ],
    limits: {
      projects: -1, // unlimited
      storage: -1, // unlimited
      users: -1, // unlimited
    },
  },
};

// Helper function to get price ID from plan name and interval
export function getPriceId(
  planName: string,
  interval: 'month' | 'year' = 'month'
): string {
  const priceIds: Record<string, Record<string, string>> = {
    PRO: {
      month: STRIPE_CONFIG.PRICES.PRO_MONTHLY,
      year: STRIPE_CONFIG.PRICES.PRO_YEARLY,
    },
    ENTERPRISE: {
      month: STRIPE_CONFIG.PRICES.ENTERPRISE_MONTHLY,
      year: STRIPE_CONFIG.PRICES.ENTERPRISE_YEARLY,
    },
  };
  return priceIds[planName.toUpperCase()]?.[interval] || '';
}

// Helper function to get plan from price ID
export function getPlanFromPriceId(priceId: string): string {
  const priceToPlan: Record<string, string> = {
    [STRIPE_CONFIG.PRICES.PRO_MONTHLY]: 'PRO',
    [STRIPE_CONFIG.PRICES.PRO_YEARLY]: 'PRO',
    [STRIPE_CONFIG.PRICES.ENTERPRISE_MONTHLY]: 'ENTERPRISE',
    [STRIPE_CONFIG.PRICES.ENTERPRISE_YEARLY]: 'ENTERPRISE',
  };
  return priceToPlan[priceId] || 'FREE';
}

// Helper function to get interval from price ID
export function getIntervalFromPriceId(priceId: string): 'month' | 'year' {
  const yearlyPriceIds = [
    STRIPE_CONFIG.PRICES.PRO_YEARLY,
    STRIPE_CONFIG.PRICES.ENTERPRISE_YEARLY,
  ];
  return yearlyPriceIds.includes(priceId) ? 'year' : 'month';
}

// Helper function to calculate annual discount
export function calculateAnnualDiscount(monthlyPrice: number): number {
  const annualPrice = monthlyPrice * 12;
  const discount =
    annualPrice * (STRIPE_CONFIG.ANNUAL_DISCOUNT_PERCENTAGE / 100);
  return Math.round(annualPrice - discount);
}
