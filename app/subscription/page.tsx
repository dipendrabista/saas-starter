/**
 * Enhanced Subscription Management Page
 *
 * A comprehensive subscription management page with database-driven features.
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, H2, H3, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import {
  EnhancedPlanSwitcher,
  PaymentMethodManager,
} from '@/components/stripe';
import {
  Calendar,
  CreditCard,
  Settings,
  AlertCircle,
  CheckCircle,
  Clock,
  DollarSign,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { showErrorToast, showInfoToast } from '@/lib/stripe/toasts';
import type { Subscription, PlanDetails } from '@/lib/stripe';
import { logger } from '@/lib/logger';

interface SubscriptionData {
  subscription: Subscription;
  user: {
    id: string;
    email: string;
    name: string;
  };
  planDetails?: PlanDetails;
  usage?: {
    plan: string;
    limits: {
      maxUsers?: number;
      maxStorage?: number;
    };
    usage: {
      files: number;
      storage: number;
    };
  };
}

export default function SubscriptionPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { hasPermission, isLoading: permissionsLoading } = usePermissions();
  const [subscriptionData, setSubscriptionData] =
    useState<SubscriptionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ Permission check
  useEffect(() => {
    if (authLoading || permissionsLoading) return;

    if (!isAuthenticated || !user) {
      router.push('/auth/login');
      return;
    }

    if (!hasPermission('subscription:view_page')) {
      router.push('/dashboard');
      return;
    }

    fetchSubscriptionData();
  }, [
    isAuthenticated,
    user,
    authLoading,
    permissionsLoading,
    router,
    hasPermission,
  ]);

  const fetchSubscriptionData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/subscriptions');
      const data = await response.json();

      if (response.ok) {
        setSubscriptionData(data);
      } else {
        throw new Error(data.error || 'Failed to fetch subscription data');
      }
    } catch (error) {
      logger.error('Error fetching subscription data:', error as Error);
      setError(error instanceof Error ? error.message : 'Unknown error');
      showErrorToast(
        'SUBSCRIPTION_CREATION_FAILED',
        'Failed to load subscription data'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlanSwitch = async (newPlan: string) => {
    try {
      await fetchSubscriptionData();
      showInfoToast(
        'BILLING_CYCLE_INFO',
        `Successfully switched to ${newPlan} plan`
      );
    } catch (error) {
      logger.error('Error refreshing subscription data:', error as Error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-500/100/20 text-green-800';
      case 'cancelled':
        return 'bg-red-500/100/20 text-red-800';
      case 'past_due':
        return 'bg-yellow-500/100/20 text-yellow-800';
      case 'trialing':
        return 'bg-blue-500/20 text-blue-800';
      default:
        return 'bg-muted text-foreground';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatStorage = (bytes: number) => {
    const gb = bytes / (1024 * 1024 * 1024);
    return `${gb.toFixed(2)} GB`;
  };

  if (authLoading || isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <P>Loading subscription data...</P>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <H1>Access Denied</H1>
          <P>Please sign in to view your subscription.</P>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <div>
                <H3>Error Loading Subscription</H3>
                <P>{error}</P>
                <Button
                  onClick={fetchSubscriptionData}
                  variant="outline"
                  className="mt-4"
                >
                  Try Again
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!subscriptionData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <H1>No Subscription Found</H1>
          <P>You don't have an active subscription.</P>
        </div>
      </div>
    );
  }

  const {
    subscription,
    user: subscriptionUser,
    planDetails,
    usage,
  } = subscriptionData;

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="text-center">
        <H1>Subscription Management</H1>
        <P className="text-muted-foreground">
          Manage your subscription, billing, and payment methods
        </P>
      </div>

      {/* Current Subscription Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <span>Current Subscription</span>
          </CardTitle>
          <CardDescription>
            Your current plan and billing information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Plan Info */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <H3 className="text-lg">{subscription.plan}</H3>
                <Badge className={getStatusColor(subscription.status)}>
                  {subscription.status}
                </Badge>
              </div>
              {planDetails && (
                <P className="text-muted-foreground">
                  {planDetails.description}
                </P>
              )}
            </div>

            {/* Billing Info */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Billing</span>
              </div>
              {planDetails && (
                <P className="text-lg font-semibold">
                  ${planDetails.price}/{planDetails.interval}
                </P>
              )}
              {subscription.stripeCurrentPeriodEnd && (
                <P className="text-sm text-muted-foreground">
                  Next billing:{' '}
                  {formatDate(subscription.stripeCurrentPeriodEnd)}
                </P>
              )}
            </div>

            {/* Usage Info */}
            {usage && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Settings className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Usage</span>
                </div>
                <P className="text-sm">
                  {usage.usage.files} files,{' '}
                  {formatStorage(usage.usage.storage)}
                </P>
                {usage.limits.maxStorage && (
                  <P className="text-sm text-muted-foreground">
                    of {usage.limits.maxStorage} GB
                  </P>
                )}
              </div>
            )}
          </div>

          {/* Trial Info */}
          {subscription.trialEndsAt && (
            <div className="flex items-center space-x-2 p-4 bg-blue-500/10 rounded-lg">
              <Clock className="h-5 w-5 text-blue-500" />
              <div>
                <P className="font-medium text-blue-900">Trial Period Active</P>
                <P className="text-sm text-blue-700 dark:text-blue-300">
                  Trial ends on {formatDate(subscription.trialEndsAt)}
                </P>
              </div>
            </div>
          )}

          {/* Cancellation Notice */}
          {subscription.cancelAtPeriodEnd && (
            <div className="flex items-center space-x-2 p-4 bg-yellow-500/10 rounded-lg">
              <AlertCircle className="h-5 w-5 text-yellow-500" />
              <div>
                <P className="font-medium text-yellow-900">
                  Subscription Ending
                </P>
                <P className="text-sm text-yellow-700 dark:text-yellow-300">
                  Your subscription will end on{' '}
                  {formatDate(subscription.stripeCurrentPeriodEnd || '')}
                </P>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Plan Switching */}
      <Card>
        <CardHeader>
          <CardTitle>Change Plan</CardTitle>
          <CardDescription>
            Switch between different subscription plans
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EnhancedPlanSwitcher
            currentPlan={subscription.plan}
            onPlanSwitch={handlePlanSwitch}
            showValidationErrors={true}
            enablePreview={true}
          />
        </CardContent>
      </Card>

      {/* Payment Methods */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="h-5 w-5" />
            <span>Payment Methods</span>
          </CardTitle>
          <CardDescription>
            Manage your payment methods and billing information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PaymentMethodManager />
        </CardContent>
      </Card>

      {/* Billing History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Billing History</span>
          </CardTitle>
          <CardDescription>
            View your billing history and invoices
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <P className="text-muted-foreground">
              Billing history will be available through the billing portal
            </P>
            <Button variant="outline" className="mt-4">
              Open Billing Portal
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
