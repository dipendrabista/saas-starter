'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H2, H4, P } from '@/components/common/Typography';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const plans = [
  {
    name: 'Free',
    description: 'Perfect for getting started',
    price: 0,
    period: 'forever',
    features: [
      'Up to 5 projects',
      'Basic analytics',
      'Email support',
      'Community access',
    ],
    limitations: ['No custom domains', 'No API access', 'Limited storage'],
    cta: 'Get started',
    popular: false,
  },
  {
    name: 'Pro',
    description: 'For growing businesses',
    price: 29,
    period: 'month',
    features: [
      'Unlimited projects',
      'Advanced analytics',
      'Priority support',
      'Custom domains',
      'API access',
      'Team collaboration',
    ],
    limitations: [],
    cta: 'Start free trial',
    popular: true,
  },
  {
    name: 'Enterprise',
    description: 'For large organizations',
    price: 99,
    period: 'month',
    features: [
      'Everything in Pro',
      'Dedicated support',
      'Custom integrations',
      'SSO authentication',
      'Advanced security',
      'SLA guarantee',
    ],
    limitations: [],
    cta: 'Contact sales',
    popular: false,
  },
];

export function PricingTable() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handlePlanSelect = async (plan: any) => {
    if (!user?.user?.email) {
      toast.error('Please sign in to select a plan');
      return;
    }

    if (plan.name === 'Free') {
      toast.info('You are already on the Free plan');
      return;
    }

    setIsLoading(plan.name);
    try {
      const response = await fetch('/api/subscriptions/create-checkout-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: plan.name.toUpperCase(),
          priceId: getPriceId(plan.name),
        }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error('Failed to create checkout user');
      }
    } catch (error) {
      console.error('Error selecting plan:', error);
      toast.error('Failed to select plan');
    } finally {
      setIsLoading(null);
    }
  };

  const getPriceId = (planName: string): string => {
    const priceIds: Record<string, string> = {
      PRO: 'price_test_pro_monthly', // Replace with actual price ID
      ENTERPRISE: 'price_test_enterprise_monthly', // Replace with actual price ID
    };
    return priceIds[planName.toUpperCase()] || '';
  };

  return (
    <section className="py-24 md:py-32">
      <div className="container">
        <div className="mx-auto mt-16 grid max-w-lg grid-cols-1 gap-8 lg:max-w-4xl lg:grid-cols-3">
          {plans.map((plan, index) => (
            <Card
              key={plan.name}
              className={cn(
                'relative group transition-all duration-300 ease-out hover:shadow-large hover:-translate-y-2',
                plan.popular && 'ring-2 ring-primary shadow-glow scale-105'
              )}
              style={{ animationDelay: `${index * 0.1}s` }}
              hover
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                  <span className="inline-flex items-center rounded-full bg-gradient-to-r from-primary to-accent px-4 py-2 text-xs font-medium text-primary-foreground shadow-soft animate-pulse-soft">
                    Most popular
                  </span>
                </div>
              )}

              <CardHeader className="text-center">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    ${plan.price}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-muted-foreground">
                      /{plan.period}
                    </span>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <H4>What's included:</H4>
                  <ul className="space-y-2">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center space-x-2">
                        <Check className="h-4 w-4 text-green-500" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                    {plan.limitations.map((limitation) => (
                      <li
                        key={limitation}
                        className="flex items-center space-x-2"
                      >
                        <X className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {limitation}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  className={cn(
                    'w-full',
                    plan.popular &&
                      'bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90'
                  )}
                  variant={plan.popular ? 'gradient' : 'outline'}
                  size="lg"
                  onClick={() => handlePlanSelect(plan)}
                  disabled={isLoading === plan.name}
                >
                  {isLoading === plan.name ? 'Processing...' : plan.cta}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-sm text-muted-foreground">
            All plans include a 14-day free trial. No credit card required.
          </p>
        </div>
      </div>
    </section>
  );
}
