/**
 * Stripe Database Operations Module
 *
 * Database-driven operations for Stripe integration.
 * Copy this file to your new project for robust data persistence.
 */

import { prisma } from '@/lib/db';
import type { PlanName } from './types';

// User subscription operations
export async function getUserSubscription(userId: string) {
  return await prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscription: {
        include: {
          planDetails: true,
        },
      },
    },
  });
}

export async function getUserSubscriptionByEmail(email: string) {
  return await prisma.user.findUnique({
    where: { email },
    include: {
      subscription: {
        include: {
          planDetails: true,
        },
      },
    },
  });
}

export async function createUserSubscription(data: {
  userId: string;
  stripeCustomerId: string;
  plan?: string;
  status?: string;
}) {
  return await prisma.subscription.create({
    data: {
      userId: data.userId,
      stripeCustomerId: data.stripeCustomerId,
      plan: data.plan || 'FREE',
      status: data.status || 'ACTIVE',
    },
  });
}

export async function updateUserSubscription(
  userId: string,
  data: {
    stripeSubscriptionId?: string;
    stripePriceId?: string;
    stripeCurrentPeriodEnd?: Date;
    plan?: string;
    status?: string;
    cancelAtPeriodEnd?: boolean;
    defaultPaymentMethodId?: string;
    lastPaymentFailedAt?: Date;
    retryCount?: number;
  }
) {
  return await prisma.subscription.update({
    where: { userId },
    data,
  });
}

export async function cancelUserSubscription(userId: string) {
  return await prisma.subscription.update({
    where: { userId },
    data: {
      cancelAtPeriodEnd: true,
      status: 'CANCELLED',
    },
  });
}

// Plan operations
export async function getPlanByName(planName: string) {
  return await prisma.plan.findUnique({
    where: { name: planName },
  });
}

export async function getAllPlans() {
  return await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  });
}

export async function createPlan(data: {
  name: string;
  description?: string;
  price: number;
  currency: string;
  interval: string;
  stripePriceId?: string;
  stripeProductId?: string;
  features?: string;
  maxUsers?: number;
  maxStorage?: number;
  isPopular?: boolean;
  sortOrder?: number;
}) {
  return await prisma.plan.create({
    data: {
      name: data.name,
      description: data.description,
      price: data.price,
      currency: data.currency,
      interval: data.interval,
      stripePriceId: data.stripePriceId,
      stripeProductId: data.stripeProductId,
      features: data.features,
      maxUsers: data.maxUsers,
      maxStorage: data.maxStorage,
      isPopular: data.isPopular || false,
      sortOrder: data.sortOrder || 0,
    },
  });
}

// Audit log operations
export async function createAuditLog(data: {
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  return await prisma.auditLog.create({
    data: {
      userId: data.userId,
      action: data.action,
      resource: data.resource,
      resourceId: data.resourceId,
      details: data.details,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
    },
  });
}

export async function getAuditLogs(userId: string, limit: number = 50) {
  return await prisma.auditLog.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

// Notification operations
export async function createNotification(data: {
  userId: string;
  title: string;
  message: string;
  type: string;
  data?: string;
}) {
  return await prisma.notification.create({
    data: {
      userId: data.userId,
      title: data.title,
      message: data.message,
      type: data.type,
      data: data.data,
    },
  });
}

export async function getUserNotifications(
  userId: string,
  unreadOnly: boolean = false
) {
  return await prisma.notification.findMany({
    where: {
      userId,
      ...(unreadOnly && { isRead: false }),
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function markNotificationAsRead(notificationId: string) {
  return await prisma.notification.update({
    where: { id: notificationId },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
}

export async function markAllNotificationsAsRead(userId: string) {
  return await prisma.notification.updateMany({
    where: {
      userId,
      isRead: false,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
}

// Analytics operations
export async function getSubscriptionAnalytics() {
  const totalSubscriptions = await prisma.subscription.count();
  const activeSubscriptions = await prisma.subscription.count({
    where: { status: 'ACTIVE' },
  });
  const cancelledSubscriptions = await prisma.subscription.count({
    where: { status: 'CANCELLED' },
  });

  const planDistribution = await prisma.subscription.groupBy({
    by: ['plan'],
    _count: {
      plan: true,
    },
  });

  const monthlyRevenue = await prisma.subscription.aggregate({
    where: {
      status: 'ACTIVE',
      plan: { not: 'FREE' },
    },
    _sum: {
      // This would need to be calculated based on plan prices
      // For now, we'll return the count
    },
  });

  return {
    totalSubscriptions,
    activeSubscriptions,
    cancelledSubscriptions,
    planDistribution,
    monthlyRevenue,
  };
}

export async function getUserAnalytics(userId: string) {
  const user = await getUserSubscription(userId);
  const auditLogs = await getAuditLogs(userId, 10);
  const notifications = await getUserNotifications(userId, true);

  return {
    user,
    recentActivity: auditLogs,
    unreadNotifications: notifications,
  };
}

// Payment method operations
export async function updateUserPaymentMethod(
  userId: string,
  paymentMethodId: string
) {
  return await prisma.subscription.update({
    where: { userId },
    data: { defaultPaymentMethodId: paymentMethodId },
  });
}

export async function recordPaymentFailure(userId: string) {
  return await prisma.subscription.update({
    where: { userId },
    data: {
      lastPaymentFailedAt: new Date(),
      retryCount: {
        increment: 1,
      },
    },
  });
}

export async function resetPaymentFailure(userId: string) {
  return await prisma.subscription.update({
    where: { userId },
    data: {
      lastPaymentFailedAt: null,
      retryCount: 0,
    },
  });
}

// Feature access operations
export async function canUserAccessFeature(
  userId: string,
  feature: string
): Promise<boolean> {
  const user = await getUserSubscription(userId);

  if (!user?.subscription) {
    return false;
  }

  const plan = await getPlanByName(user.subscription.plan);
  if (!plan?.features) {
    return false;
  }

  try {
    const features = JSON.parse(plan.features);
    return features.includes(feature);
  } catch {
    return false;
  }
}

export async function getUserUsage(userId: string) {
  const user = await getUserSubscription(userId);

  if (!user?.subscription) {
    return null;
  }

  const plan = await getPlanByName(user.subscription.plan);
  if (!plan) {
    return null;
  }

  // Get actual usage from your application
  const fileCount = await prisma.file.count({
    where: { userId },
  });

  const totalFileSize = await prisma.file.aggregate({
    where: { userId },
    _sum: { size: true },
  });

  return {
    plan: user.subscription.plan,
    limits: {
      maxUsers: plan.maxUsers,
      maxStorage: plan.maxStorage,
    },
    usage: {
      files: fileCount,
      storage: totalFileSize._sum.size || 0,
    },
  };
}

// Webhook operations
export async function processWebhookEvent(
  eventType: string,
  eventData: unknown,
  userId?: string
) {
  const operations = [];

  switch (eventType) {
    case 'checkout.session.completed':
      if (userId) {
        operations.push(
          createAuditLog({
            userId,
            action: 'CHECKOUT_COMPLETED',
            resource: 'CheckoutSession',
            resourceId: eventData.id,
            details: JSON.stringify(eventData),
          })
        );
      }
      break;

    case 'customer.subscription.updated':
      if (userId) {
        operations.push(
          createAuditLog({
            userId,
            action: 'SUBSCRIPTION_UPDATED',
            resource: 'Subscription',
            resourceId: eventData.id,
            details: JSON.stringify(eventData),
          })
        );
      }
      break;

    case 'invoice.payment_failed':
      if (userId) {
        operations.push(
          recordPaymentFailure(userId),
          createNotification({
            userId,
            title: 'Payment Failed',
            message:
              'Your payment could not be processed. Please update your payment method.',
            type: 'ERROR',
          })
        );
      }
      break;

    case 'invoice.payment_succeeded':
      if (userId) {
        operations.push(
          resetPaymentFailure(userId),
          createNotification({
            userId,
            title: 'Payment Successful',
            message: 'Your payment has been processed successfully.',
            type: 'SUCCESS',
          })
        );
      }
      break;
  }

  return await Promise.all(operations);
}

// Cleanup operations
export async function cleanupExpiredData() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  // Clean up old audit logs
  await prisma.auditLog.deleteMany({
    where: {
      createdAt: {
        lt: thirtyDaysAgo,
      },
    },
  });

  // Clean up old notifications
  await prisma.notification.deleteMany({
    where: {
      createdAt: {
        lt: thirtyDaysAgo,
      },
      isRead: true,
    },
  });
}
