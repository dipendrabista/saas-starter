import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { switchSubscriptionPlan, getUpcomingInvoice } from '@/lib/stripe';
import { prisma } from '@/lib/db';
import {
import { logger } from '@/lib/logger';
  validatePlanSwitch,
  validatePlanUpgrade,
  validatePriceId,
  validateSubscriptionId,
  sanitizeEmail,
  ERROR_MESSAGES,
} from '@/lib/stripe/validation';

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
    const validation = validatePlanSwitch(body);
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

    const { newPriceId, prorationBehavior = 'create_prorations' } =
      validation.data;

    // Validate price ID
    if (!validatePriceId(newPriceId)) {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.INVALID_PLAN,
          code: 'INVALID_PRICE_ID',
        },
        { status: 400 }
      );
    }

    // Get user with subscription
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { subscription: true },
    });

    if (!user?.subscription?.stripeSubscriptionId) {
      return NextResponse.json(
        { error: 'No active subscription found' },
        { status: 404 }
      );
    }

    // Switch the subscription plan
    const updatedSubscription = await switchSubscriptionPlan(
      user.subscription.stripeSubscriptionId,
      newPriceId,
      prorationBehavior
    );

    // Update database
    await prisma.subscription.update({
      where: { userId: user.id },
      data: {
        stripePriceId: newPriceId,
        stripeCurrentPeriodEnd: new Date(
          updatedSubscription.current_period_end * 1000
        ),
        status: updatedSubscription.status.toUpperCase(),
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'SUBSCRIPTION_PLAN_SWITCHED',
        resource: 'Subscription',
        details: JSON.stringify({
          oldPriceId: user.subscription.stripePriceId,
          newPriceId,
          prorationBehavior,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      subscription: updatedSubscription,
    });
  } catch (error) {
    logger.error('Error switching plan:', error as Error);
    return NextResponse.json(
      { error: 'Failed to switch plan' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const newPriceId = searchParams.get('newPriceId');

    if (!newPriceId) {
      return NextResponse.json(
        { error: 'Missing newPriceId parameter' },
        { status: 400 }
      );
    }

    // Get user with subscription
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { subscription: true },
    });

    if (!user?.subscription?.stripeCustomerId) {
      return NextResponse.json({ error: 'No customer found' }, { status: 404 });
    }

    // Get upcoming invoice preview
    const upcomingInvoice = await getUpcomingInvoice(
      user.subscription.stripeCustomerId,
      newPriceId
    );

    return NextResponse.json({
      preview: {
        amount: upcomingInvoice.amount_due,
        currency: upcomingInvoice.currency,
        nextBillingDate: new Date(
          upcomingInvoice.period_end * 1000
        ).toISOString(),
        prorationAmount:
          upcomingInvoice.lines.data.find((line) => line.proration)?.amount ||
          0,
      },
    });
  } catch (error) {
    logger.error('Error getting plan switch preview:', error as Error);
    return NextResponse.json(
      { error: 'Failed to get preview' },
      { status: 500 }
    );
  }
}
