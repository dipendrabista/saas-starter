/**
 * Create Checkout Session API Route Template
 *
 * Copy this file to your new project at: app/api/subscriptions/create-checkout-session/route.ts
 * Update the database imports and logic as needed.
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth'; // Update this import path
import {
import { logger } from '@/lib/logger';
  createStripeCustomer,
  createCheckoutSession,
  getPriceId,
} from '@/lib/stripe';
// import { db } from '@/lib/db'; // Uncomment and update this import

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { priceId, plan } = await req.json();

    if (!priceId || !plan) {
      return NextResponse.json(
        { error: 'Missing priceId or plan' },
        { status: 400 }
      );
    }

    // Get user with subscription
    // const user = await db.user.findUnique({
    //   where: { email: session.user.email },
    //   include: { subscription: true },
    // });

    // if (!user) {
    //   return NextResponse.json({ error: 'User not found' }, { status: 404 });
    // }

    // let customerId = user.subscription?.stripeCustomerId;

    // // Create Stripe customer if doesn't exist
    // if (!customerId) {
    //   const customer = await createStripeCustomer(user.email, user.name || undefined);
    //   customerId = customer.id;

    //   // Update user subscription with customer ID
    //   await db.subscription.upsert({
    //     where: { userId: user.id },
    //     update: { stripeCustomerId: customerId },
    //     create: {
    //       userId: user.id,
    //       stripeCustomerId: customerId,
    //       plan: 'FREE',
    //       status: 'ACTIVE',
    //     },
    //   });
    // }

    // For now, create a temporary customer ID
    const customer = await createStripeCustomer(
      session.user.email,
      session.user.name || undefined
    );
    const customerId = customer.id;

    // Create checkout session
    const checkoutSession = await createCheckoutSession({
      customerId,
      priceId,
      successUrl: `${process.env.NEXTAUTH_URL}/dashboard?success=true`,
      cancelUrl: `${process.env.NEXTAUTH_URL}/pricing?canceled=true`,
      metadata: {
        userId: 'temp-user-id', // Replace with actual user ID
        plan,
      },
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    logger.error('Error creating checkout session:', error as Error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
