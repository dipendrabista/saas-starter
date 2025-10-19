import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { retryFailedPayment } from '@/lib/stripe';
import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { invoiceId } = await req.json();

    if (!invoiceId) {
      return NextResponse.json(
        { error: 'Missing invoiceId' },
        { status: 400 }
      );
    }

    // Get user with subscription
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { subscription: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Retry the failed payment
    const paidInvoice = await retryFailedPayment(invoiceId);

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'PAYMENT_RETRY_SUCCESS',
        resource: 'Invoice',
        details: JSON.stringify({
          invoiceId,
          amount: paidInvoice.amount_paid,
          status: paidInvoice.status,
        }),
      },
    });

    // Create success notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: 'Payment Successful',
        message: 'Your payment has been processed successfully.',
        type: 'SUCCESS',
      },
    });

    return NextResponse.json({ 
      success: true, 
      invoice: paidInvoice 
    });
  } catch (error) {
    logger.error('Error retrying payment:', error as Error);

    // Create error notification
    const session = await getServerSession(authOptions);
    if (session?.user?.email) {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email },
      });

      if (user) {
        await prisma.notification.create({
          data: {
            userId: user.id,
            title: 'Payment Retry Failed',
            message: 'Unable to process your payment. Please update your payment method.',
            type: 'ERROR',
          },
        });
      }
    }

    return NextResponse.json(
      { error: 'Failed to retry payment' },
      { status: 500 }
    );
  }
}
