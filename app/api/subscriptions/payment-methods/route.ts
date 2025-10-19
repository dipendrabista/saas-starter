import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { 
  getCustomerPaymentMethods, 
  updateSubscriptionPaymentMethod,
  detachPaymentMethod 
} from '@/lib/stripe';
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
      include: { subscription: true },
    });

    if (!user?.subscription?.stripeCustomerId) {
      return NextResponse.json(
        { error: 'No customer found' },
        { status: 404 }
      );
    }

    // Get payment methods
    const paymentMethods = await getCustomerPaymentMethods(
      user.subscription.stripeCustomerId
    );

    const formattedPaymentMethods = paymentMethods.data.map(pm => ({
      id: pm.id,
      type: pm.type,
      card: pm.card ? {
        brand: pm.card.brand,
        last4: pm.card.last4,
        exp_month: pm.card.exp_month,
        exp_year: pm.card.exp_year,
      } : null,
      isDefault: pm.id === user.subscription?.defaultPaymentMethodId,
    }));

    return NextResponse.json({ paymentMethods: formattedPaymentMethods });
  } catch (error) {
    logger.error('Error fetching payment methods:', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch payment methods' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, paymentMethodId, subscriptionId } = await req.json();

    if (!action || !paymentMethodId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get user with subscription
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { subscription: true },
    });

    if (!user?.subscription) {
      return NextResponse.json(
        { error: 'No subscription found' },
        { status: 404 }
      );
    }

    switch (action) {
      case 'set_default':
        if (!user.subscription.stripeSubscriptionId) {
          return NextResponse.json(
            { error: 'No active subscription' },
            { status: 400 }
          );
        }

        // Update subscription's default payment method
        await updateSubscriptionPaymentMethod(
          user.subscription.stripeSubscriptionId,
          paymentMethodId
        );

        // Update database
        await prisma.subscription.update({
          where: { userId: user.id },
          data: { defaultPaymentMethodId: paymentMethodId },
        });

        break;

      case 'detach':
        // Detach payment method
        await detachPaymentMethod(paymentMethodId);

        // If this was the default payment method, clear it
        if (user.subscription.defaultPaymentMethodId === paymentMethodId) {
          await prisma.subscription.update({
            where: { userId: user.id },
            data: { defaultPaymentMethodId: null },
          });
        }

        break;

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: `PAYMENT_METHOD_${action.toUpperCase()}`,
        resource: 'PaymentMethod',
        details: JSON.stringify({
          paymentMethodId,
          action,
        }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('Error managing payment method:', error as Error);
    return NextResponse.json(
      { error: 'Failed to manage payment method' },
      { status: 500 }
    );
  }
}
