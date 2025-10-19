import { NextRequest, NextResponse } from 'next/server';
import { stripe, STRIPE_CONFIG } from '@/lib/stripe';
import { db } from '@/lib/db';
import Stripe from 'stripe';
import { logger } from '@/lib/logger';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      STRIPE_CONFIG.WEBHOOK_SECRET
    );
  } catch (err) {
    logger.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(
          event.data.object as Stripe.Checkout.Session
        );
        break;

      case 'customer.subscription.created':
        await handleSubscriptionCreated(
          event.data.object as Stripe.Subscription
        );
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(
          event.data.object as Stripe.Subscription
        );
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(
          event.data.object as Stripe.Subscription
        );
        break;

      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(
          event.data.object as Stripe.Invoice
        );
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        logger.info(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error('Webhook handler error:', error as Error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handleCheckoutSessionCompleted(
  session: Stripe.Checkout.Session
) {
  const customerId = session.customer as string;
  const subscriptionId = session.subscription as string;

  if (!customerId || !subscriptionId) {
    logger.error('Missing customer or subscription ID in checkout session');
    return;
  }

  // Get the subscription from Stripe
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const priceId = subscription.items.data[0]?.price.id;

  if (!priceId) {
    logger.error('No price ID found in subscription');
    return;
  }

  // Find user by customer ID
  const user = await db.user.findFirst({
    where: {
      subscription: {
        stripeCustomerId: customerId,
      },
    },
  });

  if (!user) {
    logger.error('User not found for customer ID:', customerId);
    return;
  }

  // Update subscription
  await db.subscription.upsert({
    where: { userId: user.id },
    update: {
      stripeSubscriptionId: subscriptionId,
      stripePriceId: priceId,
      stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
      status: subscription.status.toUpperCase(),
      plan: getPlanFromPriceId(priceId),
    },
    create: {
      userId: user.id,
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId,
      stripePriceId: priceId,
      stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
      status: subscription.status.toUpperCase(),
      plan: getPlanFromPriceId(priceId),
    },
  });

  // Create audit log
  await db.auditLog.create({
    data: {
      userId: user.id,
      action: 'SUBSCRIPTION_CREATED',
      resource: 'Subscription',
      details: JSON.stringify({
        plan: getPlanFromPriceId(priceId),
        subscriptionId,
        priceId,
      }),
    },
  });
}

async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;
  const priceId = subscription.items.data[0]?.price.id;

  if (!priceId) {
    logger.error('No price ID found in subscription');
    return;
  }

  const user = await db.user.findFirst({
    where: {
      subscription: {
        stripeCustomerId: customerId,
      },
    },
  });

  if (!user) {
    logger.error('User not found for customer ID:', customerId);
    return;
  }

  await db.subscription.upsert({
    where: { userId: user.id },
    update: {
      stripeSubscriptionId: subscription.id,
      stripePriceId: priceId,
      stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
      status: subscription.status.toUpperCase(),
      plan: getPlanFromPriceId(priceId),
    },
    create: {
      userId: user.id,
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscription.id,
      stripePriceId: priceId,
      stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
      status: subscription.status.toUpperCase(),
      plan: getPlanFromPriceId(priceId),
    },
  });
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;
  const priceId = subscription.items.data[0]?.price.id;

  if (!priceId) {
    logger.error('No price ID found in subscription');
    return;
  }

  const user = await db.user.findFirst({
    where: {
      subscription: {
        stripeCustomerId: customerId,
      },
    },
  });

  if (!user) {
    logger.error('User not found for customer ID:', customerId);
    return;
  }

  await db.subscription.update({
    where: { userId: user.id },
    data: {
      stripeSubscriptionId: subscription.id,
      stripePriceId: priceId,
      stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
      status: subscription.status.toUpperCase(),
      plan: getPlanFromPriceId(priceId),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    },
  });

  // Create audit log
  await db.auditLog.create({
    data: {
      userId: user.id,
      action: 'SUBSCRIPTION_UPDATED',
      resource: 'Subscription',
      details: JSON.stringify({
        plan: getPlanFromPriceId(priceId),
        status: subscription.status,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      }),
    },
  });
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  const user = await db.user.findFirst({
    where: {
      subscription: {
        stripeCustomerId: customerId,
      },
    },
  });

  if (!user) {
    logger.error('User not found for customer ID:', customerId);
    return;
  }

  await db.subscription.update({
    where: { userId: user.id },
    data: {
      status: 'CANCELED',
      plan: 'FREE',
      stripeSubscriptionId: null,
      stripePriceId: null,
    },
  });

  // Create audit log
  await db.auditLog.create({
    data: {
      userId: user.id,
      action: 'SUBSCRIPTION_CANCELED',
      resource: 'Subscription',
      details: JSON.stringify({
        subscriptionId: subscription.id,
      }),
    },
  });
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string;
  const subscriptionId = invoice.subscription as string;

  if (!subscriptionId) {
    return;
  }

  const user = await db.user.findFirst({
    where: {
      subscription: {
        stripeCustomerId: customerId,
      },
    },
  });

  if (!user) {
    logger.error('User not found for customer ID:', customerId);
    return;
  }

  // Create notification
  await db.notification.create({
    data: {
      userId: user.id,
      title: 'Payment Successful',
      message: 'Your subscription payment has been processed successfully.',
      type: 'SUCCESS',
    },
  });
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string;

  const user = await db.user.findFirst({
    where: {
      subscription: {
        stripeCustomerId: customerId,
      },
    },
  });

  if (!user) {
    logger.error('User not found for customer ID:', customerId);
    return;
  }

  // Create notification
  await db.notification.create({
    data: {
      userId: user.id,
      title: 'Payment Failed',
      message:
        'Your subscription payment failed. Please update your payment method.',
      type: 'ERROR',
    },
  });
}

function getPlanFromPriceId(priceId: string): string {
  // Map Stripe price IDs to plan names
  const priceToPlan: Record<string, string> = {
    [STRIPE_CONFIG.PRICES.PRO_MONTHLY]: 'PRO',
    [STRIPE_CONFIG.PRICES.PRO_YEARLY]: 'PRO',
    [STRIPE_CONFIG.PRICES.ENTERPRISE_MONTHLY]: 'ENTERPRISE',
    [STRIPE_CONFIG.PRICES.ENTERPRISE_YEARLY]: 'ENTERPRISE',
  };

  return priceToPlan[priceId] || 'FREE';
}
