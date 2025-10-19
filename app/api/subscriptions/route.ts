import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user with subscription
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        subscription: {
          include: {
            planDetails: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      subscription: user.subscription,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    logger.error('Error fetching subscription:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch subscription' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, planId } = await req.json();

    // Get user with subscription
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { subscription: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (!user.subscription) {
      return NextResponse.json(
        { error: 'No subscription found' },
        { status: 404 }
      );
    }

            switch (action) {
              case 'cancel':
                if (user.subscription.stripeSubscriptionId) {
                  // Cancel at period end
                  await prisma.subscription.update({
                    where: { userId: user.id },
                    data: { cancelAtPeriodEnd: true },
                  });

                  // Create audit log
                  await prisma.auditLog.create({
                    data: {
                      userId: user.id,
                      action: 'SUBSCRIPTION_CANCEL_REQUESTED',
                      resource: 'Subscription',
                      details: JSON.stringify({
                        subscriptionId: user.subscription.stripeSubscriptionId,
                      }),
                    },
                  });
                }
                break;

              case 'reactivate':
                if (user.subscription.stripeSubscriptionId) {
                  // Reactivate subscription
                  await prisma.subscription.update({
                    where: { userId: user.id },
                    data: { cancelAtPeriodEnd: false },
                  });

                  // Create audit log
                  await prisma.auditLog.create({
                    data: {
                      userId: user.id,
                      action: 'SUBSCRIPTION_REACTIVATED',
                      resource: 'Subscription',
                      details: JSON.stringify({
                        subscriptionId: user.subscription.stripeSubscriptionId,
                      }),
                    },
                  });
                }
                break;

              case 'switch_plan':
                if (!planId) {
                  return NextResponse.json(
                    { error: 'Missing planId for plan switch' },
                    { status: 400 }
                  );
                }

                // Redirect to switch-plan endpoint
                return NextResponse.json({
                  redirect: `/api/subscriptions/switch-plan`,
                  message: 'Use the switch-plan endpoint for plan changes'
                });

              case 'update_payment_method':
                // Redirect to payment-methods endpoint
                return NextResponse.json({
                  redirect: `/api/subscriptions/payment-methods`,
                  message: 'Use the payment-methods endpoint for payment method updates'
                });

              default:
                return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
            }

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('Error updating subscription:', error as Error);
    return NextResponse.json(
      { error: 'Failed to update subscription' },
      { status: 500 }
    );
  }
}
