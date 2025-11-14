import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  stripe,
  createStripeCustomer,
  createCheckoutSession,
  STRIPE_CONFIG,
} from '@/lib/stripe';
import { prisma } from '@/lib/db';
import {
  validateCheckoutSession,
  validatePlanName,
  validateEmail,
  sanitizeEmail,
  sanitizeMetadata,
  ERROR_MESSAGES,
} from '@/lib/stripe/validation';
import { logger } from '@/lib/logger';
import {
  handleAsyncOperation,
  handleNetworkError,
  handlePaymentError,
} from '@/lib/stripe/toasts';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.UNAUTHORIZED,
          code: 'UNAUTHORIZED',
        },
        { status: 401 }
      );
    }

    const body = await req.json();

    // Validate request body
    const validation = validateCheckoutSession({
      customerId: 'temp', // Will be replaced with actual customer ID
      priceId: body.priceId,
      successUrl: STRIPE_CONFIG.SUCCESS_URL,
      cancelUrl: STRIPE_CONFIG.CANCEL_URL,
      metadata: body.metadata,
      trialPeriodDays: body.trialPeriodDays,
      allowPromotionCodes: body.allowPromotionCodes,
    });

    if (!validation.isValid) {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.VALIDATION_FAILED,
          details: validation.errors,
          code: 'VALIDATION_ERROR',
        },
        { status: 400 }
      );
    }

    const { priceId, plan, metadata = {} } = body;

    // Validate plan name
    if (!validatePlanName(plan)) {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.INVALID_PLAN,
          code: 'INVALID_PLAN',
        },
        { status: 400 }
      );
    }

    // Sanitize email
    const sanitizedEmail = sanitizeEmail(session.user.email);

    // Get user with subscription
    const user = await prisma.user.findUnique({
      where: { email: sanitizedEmail },
      include: { subscription: true },
    });

    if (!user) {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.CUSTOMER_NOT_FOUND,
          code: 'USER_NOT_FOUND',
        },
        { status: 404 }
      );
    }

    let customerId = user.subscription?.stripeCustomerId;

    // Create Stripe customer if doesn't exist
    if (!customerId) {
      try {
        const customer = await createStripeCustomer(
          sanitizedEmail,
          user.name ? sanitizeName(user.name) : undefined
        );
        customerId = customer.id;

        // Update user subscription with customer ID
        await prisma.subscription.upsert({
          where: { userId: user.id },
          update: { stripeCustomerId: customerId },
          create: {
            userId: user.id,
            stripeCustomerId: customerId,
            plan: 'FREE',
            status: 'ACTIVE',
          },
        });
      } catch (error) {
        logger.error('Error creating Stripe customer:', error as Error);
        return NextResponse.json(
          {
            error: ERROR_MESSAGES.SERVER_ERROR,
            code: 'CUSTOMER_CREATION_FAILED',
          },
          { status: 500 }
        );
      }
    }

    // Sanitize metadata
    const sanitizedMetadata = sanitizeMetadata({
      userId: user.id,
      plan,
      ...metadata,
    });

    // Create checkout session
    try {
      const checkoutSession = await createCheckoutSession({
        customerId,
        priceId,
        successUrl: STRIPE_CONFIG.SUCCESS_URL,
        cancelUrl: STRIPE_CONFIG.CANCEL_URL,
        metadata: sanitizedMetadata,
        trialPeriodDays: body.trialPeriodDays,
        allowPromotionCodes: body.allowPromotionCodes,
      });

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'CHECKOUT_SESSION_CREATED',
          resource: 'CheckoutSession',
          details: JSON.stringify({
            plan,
            priceId,
            customerId,
          }),
        },
      });

      return NextResponse.json({
        url: checkoutSession.url,
        sessionId: checkoutSession.id,
        success: true,
      });
    } catch (error) {
      logger.error('Error creating checkout session:', error as Error);

      // Handle specific Stripe errors
      if (error.type === 'card_error') {
        return NextResponse.json(
          {
            error: ERROR_MESSAGES.PAYMENT_FAILED,
            code: 'CARD_ERROR',
            details: error.message,
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        {
          error: ERROR_MESSAGES.SERVER_ERROR,
          code: 'CHECKOUT_SESSION_FAILED',
        },
        { status: 500 }
      );
    }
  } catch (error) {
    logger.error('Error in checkout session creation:', error as Error);

    // Handle network and other errors
    if (error.code === 'NETWORK_ERROR' || error.message?.includes('network')) {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.NETWORK_ERROR,
          code: 'NETWORK_ERROR',
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        error: ERROR_MESSAGES.SERVER_ERROR,
        code: 'INTERNAL_ERROR',
      },
      { status: 500 }
    );
  }
}
