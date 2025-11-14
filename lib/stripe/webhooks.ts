/**
 * Stripe Webhooks Module
 *
 * This module handles Stripe webhook events.
 * Copy this file to your new project and customize the handlers as needed.
 */

import { stripe } from './client';
import { STRIPE_CONFIG, getPlanFromPriceId } from './config';
import type { WebhookEvent } from './types';
import { logger } from '@/lib/logger';
import React from 'react';

// Import your database client here
// import { db } from '@/lib/db';

/**
 * Handle checkout session completed event
 */
export async function handleCheckoutSessionCompleted(session: any) {
  const customerId = session.customer as string;
  const subscriptionId = session.subscription as string;

  if (!customerId || !subscriptionId) {
    logger.error('Missing customer or subscription ID in checkout session');
    return;
  }

  // Get the subscription from Stripe
  if (!stripe) {
    logger.error('Stripe is not configured');
    return;
  }
  
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const priceId = subscription.items.data[0]?.price.id;

  if (!priceId) {
    logger.error('No price ID found in subscription');
    return;
  }

  // Find user by customer ID
  // const user = await db.user.findFirst({
  //   where: {
  //     subscription: {
  //       stripeCustomerId: customerId,
  //     },
  //   },
  // });

  // if (!user) {
  //   logger.error('User not found for customer ID:', customerId);
  //   return;
  // }

  // Update subscription in your database
  // await db.subscription.upsert({
  //   where: { userId: user.id },
  //   update: {
  //     stripeSubscriptionId: subscriptionId,
  //     stripePriceId: priceId,
  //     stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
  //     status: subscription.status.toUpperCase(),
  //     plan: getPlanFromPriceId(priceId),
  //   },
  //   create: {
  //     userId: user.id,
  //     stripeCustomerId: customerId,
  //     stripeSubscriptionId: subscriptionId,
  //     stripePriceId: priceId,
  //     stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
  //     status: subscription.status.toUpperCase(),
  //     plan: getPlanFromPriceId(priceId),
  //   },
  // });

  // Create audit log
  // await db.auditLog.create({
  //   data: {
  //     userId: user.id,
  //     action: 'SUBSCRIPTION_CREATED',
  //     resource: 'Subscription',
  //     details: JSON.stringify({
  //       plan: getPlanFromPriceId(priceId),
  //       subscriptionId,
  //       priceId,
  //     }),
  //   },
  // });

  logger.info('Checkout session completed:', {
    customerId,
    subscriptionId,
    priceId,
  });
}

/**
 * Handle subscription created event
 */
export async function handleSubscriptionCreated(subscription: any) {
  const customerId = subscription.customer as string;
  const priceId = subscription.items.data[0]?.price.id;

  if (!priceId) {
    logger.error('No price ID found in subscription');
    return;
  }

  logger.info('Subscription created:', {
    customerId,
    subscriptionId: subscription.id,
    priceId,
  });

  // Add your database update logic here
}

/**
 * Handle subscription updated event
 */
export async function handleSubscriptionUpdated(subscription: any) {
  const customerId = subscription.customer as string;
  const priceId = subscription.items.data[0]?.price.id;

  if (!priceId) {
    logger.error('No price ID found in subscription');
    return;
  }

  logger.info('Subscription updated:', {
    customerId,
    subscriptionId: subscription.id,
    priceId,
    status: subscription.status,
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
  });

  // Add your database update logic here
}

/**
 * Handle subscription deleted event
 */
export async function handleSubscriptionDeleted(subscription: any) {
  const customerId = subscription.customer as string;

  logger.info('Subscription deleted:', {
    customerId,
    subscriptionId: subscription.id,
  });

  // Add your database update logic here
}

/**
 * Handle invoice payment succeeded event
 */
export async function handleInvoicePaymentSucceeded(invoice: React.FormEvent) {
  const customerId = invoice.customer as string;
  const subscriptionId = invoice.subscription as string;

  if (!subscriptionId) {
    return;
  }

  logger.info('Invoice payment succeeded:', { customerId, subscriptionId });

  // Add your notification logic here
}

/**
 * Handle invoice payment failed event
 */
export async function handleInvoicePaymentFailed(invoice: React.FormEvent) {
  const customerId = invoice.customer as string;

  logger.info('Invoice payment failed:', { customerId });

  // Add your notification logic here
}

/**
 * Main webhook handler
 */
export async function handleWebhookEvent(event: WebhookEvent) {
  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object);
        break;

      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;

      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object);
        break;

      default:
        logger.info(`Unhandled event type: ${event.type}`);
    }
  } catch (error) {
    logger.error('Webhook handler error:', error as Error);
    throw error;
  }
}
