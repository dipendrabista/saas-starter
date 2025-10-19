'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { H3, P, Small } from '@/components/common/Typography';
import { Check, X, CreditCard, Calendar, Users, HardDrive } from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';

interface Subscription {
  id: string;
  plan: string;
  status: string;
  stripeCurrentPeriodEnd?: string;
  cancelAtPeriodEnd: boolean;
  planDetails?: {
    name: string;
    price: number;
    features: string;
    maxUsers?: number;
    maxStorage?: number;
  };
}

interface SubscriptionManagerProps {
  subscription?: Subscription;
}

export function SubscriptionManager({
  subscription,
}: SubscriptionManagerProps) {
  const { user } = useAuth();
  const { tenant } = useTenant();
  const [isLoading, setIsLoading] = useState(false);
  const [currentSubscription, setCurrentSubscription] = useState<
    Subscription | undefined
  >(subscription);

  const handleUpgrade = async (plan: string) => {
    if (!user?.email) {
      toast.error('Please sign in to upgrade your plan');
      return;
    }

    if (!tenant?.id) {
      toast.error('Tenant context required for subscription management');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        '/api/subscriptions/create-checkout-session',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            plan,
            priceId: getPriceId(plan),
          }),
        }
      );

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error('Failed to create checkout session');
      }
    } catch (error) {
      logger.error('Error upgrading subscription:', error as Error);
      toast.error('Failed to upgrade subscription');
    } finally {
      setIsLoading(false);
    }
  };

  const handleManageBilling = async () => {
    if (!user?.email) {
      toast.error('Please sign in to manage billing');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/subscriptions/billing-portal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          returnUrl: window.location.href,
        }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error('Failed to open billing portal');
      }
    } catch (error) {
      logger.error('Error opening billing portal:', error as Error);
      toast.error('Failed to open billing portal');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!currentSubscription) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/subscriptions', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'cancel',
        }),
      });

      if (response.ok) {
        setCurrentSubscription({
          ...currentSubscription,
          cancelAtPeriodEnd: true,
        });
        toast.success(
          'Subscription will be canceled at the end of the current period'
        );
      } else {
        toast.error('Failed to cancel subscription');
      }
    } catch (error) {
      logger.error('Error canceling subscription:', error as Error);
      toast.error('Failed to cancel subscription');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReactivateSubscription = async () => {
    if (!currentSubscription) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/subscriptions', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'reactivate',
        }),
      });

      if (response.ok) {
        setCurrentSubscription({
          ...currentSubscription,
          cancelAtPeriodEnd: false,
        });
        toast.success('Subscription reactivated successfully');
      } else {
        toast.error('Failed to reactivate subscription');
      }
    } catch (error) {
      logger.error('Error reactivating subscription:', error as Error);
      toast.error('Failed to reactivate subscription');
    } finally {
      setIsLoading(false);
    }
  };

  const getPriceId = (plan: string): string => {
    const priceIds: Record<string, string> = {
      PRO: 'price_test_pro_monthly', // Replace with actual price ID
      ENTERPRISE: 'price_test_enterprise_monthly', // Replace with actual price ID
    };
    return priceIds[plan] || '';
  };

  const getPlanFeatures = (plan: string) => {
    const features: Record<string, string[]> = {
      FREE: [
        'Up to 5 projects',
        'Basic support',
        '1GB storage',
        'Standard templates',
      ],
      PRO: [
        'Unlimited projects',
        'Priority support',
        '50GB storage',
        'Premium templates',
        'Advanced analytics',
        'Team collaboration (up to 5 users)',
      ],
      ENTERPRISE: [
        'Everything in Pro',
        'Unlimited storage',
        'Custom integrations',
        'Dedicated support',
        'Advanced security',
        'Custom branding',
        'Unlimited users',
      ],
    };
    return features[plan] || [];
  };

  const getPlanPrice = (plan: string) => {
    const prices: Record<string, number> = {
      FREE: 0,
      PRO: 29,
      ENTERPRISE: 99,
    };
    return prices[plan] || 0;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-500/100/20 text-green-800';
      case 'canceled':
        return 'bg-red-500/100/20 text-red-800';
      case 'past_due':
        return 'bg-yellow-500/100/20 text-yellow-800';
      default:
        return 'bg-muted text-foreground';
    }
  };

  if (!currentSubscription) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Active Subscription</CardTitle>
          <CardDescription>
            You don't have an active subscription. Choose a plan to get started.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => handleUpgrade('PRO')} disabled={isLoading}>
            Choose a Plan
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Subscription */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Current Plan
              </CardTitle>
              <CardDescription>
                Manage your subscription and billing
              </CardDescription>
            </div>
            <Badge className={getStatusColor(currentSubscription.status)}>
              {currentSubscription.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <H3 className="text-lg font-semibold">
                {currentSubscription.plan} Plan
              </H3>
              <P className="text-2xl font-bold text-foreground">
                ${getPlanPrice(currentSubscription.plan)}
                <Small className="text-sm font-normal text-muted-foreground">
                  /month
                </Small>
              </P>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Small>Next billing date</Small>
              </div>
              <P className="font-medium">
                {formatDate(currentSubscription.stripeCurrentPeriodEnd)}
              </P>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <Small>Team members</Small>
              </div>
              <P className="font-medium">
                {currentSubscription.plan === 'FREE'
                  ? '1'
                  : currentSubscription.plan === 'PRO'
                    ? 'Up to 5'
                    : 'Unlimited'}
              </P>
            </div>
          </div>

          {currentSubscription.cancelAtPeriodEnd && (
            <div className="p-4 bg-yellow-500/10 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2">
                <X className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                <P className="text-yellow-800 font-medium">
                  Your subscription will be canceled on{' '}
                  {formatDate(currentSubscription.stripeCurrentPeriodEnd)}
                </P>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleManageBilling}
              disabled={isLoading}
              variant="outline"
            >
              Manage Billing
            </Button>

            {currentSubscription.plan !== 'FREE' && (
              <>
                {currentSubscription.cancelAtPeriodEnd ? (
                  <Button
                    onClick={handleReactivateSubscription}
                    disabled={isLoading}
                    variant="default"
                  >
                    Reactivate Subscription
                  </Button>
                ) : (
                  <Button
                    onClick={handleCancelSubscription}
                    disabled={isLoading}
                    variant="destructive"
                  >
                    Cancel Subscription
                  </Button>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Plan Features */}
      <Card>
        <CardHeader>
          <CardTitle>Current Plan Features</CardTitle>
          <CardDescription>
            What's included in your {currentSubscription.plan} plan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {getPlanFeatures(currentSubscription.plan).map((feature, index) => (
              <div key={index} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600 dark:text-green-400 flex-shrink-0" />
                <P className="text-sm">{feature}</P>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Options */}
      {currentSubscription.plan !== 'ENTERPRISE' && (
        <Card>
          <CardHeader>
            <CardTitle>Upgrade Your Plan</CardTitle>
            <CardDescription>
              Get more features and capabilities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentSubscription.plan === 'FREE' && (
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <H3 className="text-lg font-semibold">Pro Plan</H3>
                    <P className="text-2xl font-bold text-foreground">
                      $29<Small className="text-sm font-normal">/month</Small>
                    </P>
                  </div>
                  <P className="text-sm text-muted-foreground mb-4">
                    Perfect for growing teams and businesses
                  </P>
                  <Button
                    onClick={() => handleUpgrade('PRO')}
                    disabled={isLoading}
                    className="w-full"
                  >
                    Upgrade to Pro
                  </Button>
                </div>
              )}

              {currentSubscription.plan !== 'ENTERPRISE' && (
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <H3 className="text-lg font-semibold">Enterprise Plan</H3>
                    <P className="text-2xl font-bold text-foreground">
                      $99<Small className="text-sm font-normal">/month</Small>
                    </P>
                  </div>
                  <P className="text-sm text-muted-foreground mb-4">
                    For large organizations with advanced needs
                  </P>
                  <Button
                    onClick={() => handleUpgrade('ENTERPRISE')}
                    disabled={isLoading}
                    className="w-full"
                    variant="outline"
                  >
                    Upgrade to Enterprise
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
