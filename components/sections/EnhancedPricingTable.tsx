/**
 * Enhanced Pricing Table Component
 *
 * Database-driven pricing table with dynamic plans, features, and real-time pricing
 */

'use client';

import React, { useState, useEffect } from 'react';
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
import { H2, H4, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import {
  Check,
  X,
  Star,
  Zap,
  Shield,
  Users,
  Crown,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Clock,
  Globe,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';

interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  period: 'month' | 'year' | 'forever';
  currency: string;
  features: string[];
  limitations: string[];
  cta: string;
  popular: boolean;
  recommended: boolean;
  stripePriceId?: string;
  stripeProductId?: string;
  maxUsers?: number;
  maxProjects?: number;
  storage?: string;
  support?: string;
  customDomain?: boolean;
  apiAccess?: boolean;
  sso?: boolean;
  priority?: boolean;
  sla?: string;
  trialDays?: number;
  discount?: {
    percentage: number;
    description: string;
  };
  metadata?: Record<string, any>;
}

interface PricingFeatures {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'advanced' | 'enterprise' | 'security';
  icon: string;
}

interface PricingConfig {
  showAnnualDiscount: boolean;
  annualDiscountPercentage: number;
  currency: string;
  trialDays: number;
  features: PricingFeatures[];
}

export function EnhancedPricingTable() {
  const { user } = useAuth();
  const { tenant } = useTenant();
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [config, setConfig] = useState<PricingConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>(
    'monthly'
  );
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  // Fetch pricing data
  const fetchPricingData = async () => {
    try {
      setLoading(true);

      const response = await fetch('/api/pricing/plans');
      const result = await response.json();

      if (result.success) {
        setPlans(result.plans);
        setConfig(result.config);
      } else {
        toast.error('Failed to load pricing plans');
      }
    } catch (error) {
      logger.error('Error fetching pricing data:', error as Error);
      toast.error('Failed to load pricing plans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPricingData();
  }, []);

  const handlePlanSelect = async (plan: PricingPlan) => {
    if (!user?.user?.email) {
      toast.error('Please sign in to select a plan');
      return;
    }

    if (plan.name === 'Free') {
      toast.info('You are already on the Free plan');
      return;
    }

    setIsLoading(plan.id);
    setSelectedPlan(plan.id);

    try {
      const response = await fetch('/api/subscriptions/create-checkout-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: plan.name.toUpperCase(),
          priceId: plan.stripePriceId,
          billingCycle,
          tenantId: tenant?.id,
        }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error('Failed to create checkout session');
      }
    } catch (error) {
      logger.error('Error selecting plan:', error as Error);
      toast.error('Failed to select plan');
    } finally {
      setIsLoading(null);
      setSelectedPlan(null);
    }
  };

  const getPlanIcon = (plan: PricingPlan) => {
    if (plan.recommended) return <Crown className="h-5 w-5" />;
    if (plan.popular) return <Star className="h-5 w-5" />;
    if (plan.name.toLowerCase().includes('enterprise'))
      return <Shield className="h-5 w-5" />;
    if (plan.name.toLowerCase().includes('pro'))
      return <Zap className="h-5 w-5" />;
    return <Users className="h-5 w-5" />;
  };

  const getPlanBadge = (plan: PricingPlan) => {
    if (plan.recommended) {
      return (
        <Badge
          variant="default"
          className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white"
        >
          <Crown className="h-3 w-3 mr-1" />
          Recommended
        </Badge>
      );
    }
    if (plan.popular) {
      return (
        <Badge
          variant="default"
          className="bg-gradient-to-r from-blue-500 to-purple-600 text-white"
        >
          <Star className="h-3 w-3 mr-1" />
          Most Popular
        </Badge>
      );
    }
    return null;
  };

  const formatPrice = (price: number, period: string) => {
    if (price === 0) return 'Free';

    const formattedPrice = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: config?.currency || 'USD',
      minimumFractionDigits: 0,
    }).format(price);

    if (period === 'forever') return formattedPrice;
    return `${formattedPrice}/${period}`;
  };

  const getAnnualPrice = (plan: PricingPlan) => {
    if (plan.period === 'forever' || !config?.showAnnualDiscount)
      return plan.price;
    return Math.round(
      plan.price * 12 * (1 - config.annualDiscountPercentage / 100)
    );
  };

  if (loading) {
    return (
      <div className="py-24 md:py-32">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center mb-26">
            <div className="h-8 bg-muted rounded animate-pulse mb-4"></div>
            <div className="h-4 bg-muted rounded animate-pulse"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-96 bg-muted rounded-xl animate-pulse"
              ></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="py-24 md:py-32">
      <div className="container">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center mb-26">
          <H2 className="sm:text-4xl mb-6">
            Choose the perfect plan for your needs
          </H2>
          <P className="text-lg text-muted-foreground mb-8">
            Start with our free plan and scale as you grow. All plans include
            our core features.
          </P>

          {/* Billing Toggle */}
          {config?.showAnnualDiscount && (
            <div className="flex items-center justify-center gap-4 mb-8">
              <span
                className={cn(
                  'text-sm font-medium transition-colors',
                  billingCycle === 'monthly'
                    ? 'text-foreground'
                    : 'text-muted-foreground'
                )}
              >
                Monthly
              </span>
              <button
                onClick={() =>
                  setBillingCycle((prev) =>
                    prev === 'monthly' ? 'yearly' : 'monthly'
                  )
                }
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              >
                <span
                  className={cn(
                    'inline-block h-4 w-4 transform rounded-full bg-background transition-transform',
                    billingCycle === 'yearly'
                      ? 'translate-x-6'
                      : 'translate-x-1'
                  )}
                />
              </button>
              <span
                className={cn(
                  'text-sm font-medium transition-colors',
                  billingCycle === 'yearly'
                    ? 'text-foreground'
                    : 'text-muted-foreground'
                )}
              >
                Yearly
                {config.annualDiscountPercentage > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    Save {config.annualDiscountPercentage}%
                  </Badge>
                )}
              </span>
            </div>
          )}
        </div>

        {/* Pricing Cards */}
        <div className="mx-auto grid max-w-lg grid-cols-1 gap-8 lg:max-w-6xl lg:grid-cols-3">
          {plans.map((plan, index) => {
            const isYearly =
              billingCycle === 'yearly' && plan.period === 'month';
            const displayPrice = isYearly ? getAnnualPrice(plan) : plan.price;
            const displayPeriod = isYearly ? 'year' : plan.period;

            return (
              <Card
                key={plan.id}
                className={cn(
                  'relative group transition-all duration-300 ease-out hover:shadow-large hover:-translate-y-2',
                  plan.popular && 'ring-2 ring-primary shadow-glow scale-105',
                  plan.recommended &&
                    'ring-2 ring-yellow-400 shadow-glow scale-105'
                )}
                style={{ animationDelay: `${index * 0.1}s` }}
                hover
              >
                {/* Badge */}
                {getPlanBadge(plan) && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                    {getPlanBadge(plan)}
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div className="flex items-center justify-center mb-4">
                    <div className="p-4 rounded-full bg-primary/10 text-primary">
                      {getPlanIcon(plan)}
                    </div>
                  </div>
                  <CardTitle className="text-2xl flex items-center justify-center gap-2">
                    {plan.name}
                    {plan.recommended && (
                      <Sparkles className="h-5 w-5 text-yellow-500" />
                    )}
                  </CardTitle>
                  <CardDescription className="text-base">
                    {plan.description}
                  </CardDescription>

                  {/* Pricing */}
                  <div className="mt-6">
                    <div className="flex items-baseline justify-center gap-2">
                      <span className="text-5xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                        {formatPrice(displayPrice, displayPeriod).split('/')[0]}
                      </span>
                      {displayPrice > 0 && (
                        <span className="text-muted-foreground text-lg">
                          /{displayPeriod}
                        </span>
                      )}
                    </div>

                    {/* Annual Discount */}
                    {isYearly && config?.annualDiscountPercentage > 0 && (
                      <div className="mt-2">
                        <Badge variant="secondary" className="text-xs">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          Save {config.annualDiscountPercentage}% annually
                        </Badge>
                      </div>
                    )}

                    {/* Trial Info */}
                    {plan.trialDays && plan.trialDays > 0 && (
                      <div className="mt-2">
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {plan.trialDays}-day free trial
                        </Badge>
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Key Features */}
                  <div className="space-y-3">
                    <H4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                      What's included:
                    </H4>
                    <ul className="space-y-3">
                      {plan.features.map((feature, featureIndex) => (
                        <li
                          key={featureIndex}
                          className="flex items-start space-x-3"
                        >
                          <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm leading-relaxed">
                            {feature}
                          </span>
                        </li>
                      ))}
                      {plan.limitations.map((limitation, limitationIndex) => (
                        <li
                          key={limitationIndex}
                          className="flex items-start space-x-3"
                        >
                          <X className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-muted-foreground leading-relaxed">
                            {limitation}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Plan Details */}
                  <div className="space-y-2 pt-4 border-t">
                    {plan.maxUsers && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Max Users:
                        </span>
                        <span className="font-medium">
                          {plan.maxUsers === -1 ? 'Unlimited' : plan.maxUsers}
                        </span>
                      </div>
                    )}
                    {plan.maxProjects && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Max Projects:
                        </span>
                        <span className="font-medium">
                          {plan.maxProjects === -1
                            ? 'Unlimited'
                            : plan.maxProjects}
                        </span>
                      </div>
                    )}
                    {plan.storage && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Storage:</span>
                        <span className="font-medium">{plan.storage}</span>
                      </div>
                    )}
                    {plan.support && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Support:</span>
                        <span className="font-medium">{plan.support}</span>
                      </div>
                    )}
                  </div>

                  {/* CTA Button */}
                  <Button
                    className={cn(
                      'w-full h-12 text-base font-semibold',
                      plan.popular &&
                        'bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90',
                      plan.recommended &&
                        'bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white'
                    )}
                    variant={
                      plan.popular || plan.recommended ? 'default' : 'outline'
                    }
                    size="lg"
                    onClick={() => handlePlanSelect(plan)}
                    disabled={isLoading === plan.id}
                  >
                    {isLoading === plan.id ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                        Processing...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        {plan.cta}
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-26 text-center">
          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span>Secure payments</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4" />
              <span>Cancel anytime</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>24/7 support</span>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            All plans include a {config?.trialDays || 14}-day free trial. No
            credit card required.
          </p>
        </div>
      </div>
    </section>
  );
}
