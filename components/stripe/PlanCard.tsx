/**
 * Plan Card Component
 * 
 * A reusable component for displaying subscription plans.
 * Copy this file to your new project for consistent plan display.
 */

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H3, P } from '@/components/common/Typography';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StripeButton } from './StripeButton';
import { getPlanFeatures, getPlanPrice } from '@/lib/stripe';

interface Plan {
  name: string;
  description: string;
  price: number;
  period: string;
  features: string[];
  limitations?: string[];
  popular?: boolean;
}

interface PlanCardProps {
  plan: Plan;
  currentPlan?: string;
  onPlanSelect?: (plan: string) => void;
  className?: string;
}

export function PlanCard({ plan, currentPlan, onPlanSelect, className }: PlanCardProps) {
  const isCurrentPlan = currentPlan === plan.name.toUpperCase();
  const isFree = plan.name.toLowerCase() === 'free';

  return (
    <Card
      className={cn(
        'relative group transition-all duration-300 ease-out hover:shadow-large hover:-translate-y-2',
        plan.popular && 'ring-2 ring-primary shadow-glow scale-105',
        className
      )}
    >
      {plan.popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <div className="bg-gradient-to-r from-primary to-accent px-4 py-2 text-xs font-medium text-primary-foreground shadow-soft animate-pulse-soft rounded-full">
            Most Popular
          </div>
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
            <span className="text-muted-foreground">/{plan.period}</span>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-4">
          <ul className="space-y-2">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span className="text-sm">{feature}</span>
              </li>
            ))}
            {plan.limitations?.map((limitation) => (
              <li key={limitation} className="flex items-center space-x-2">
                <X className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm text-muted-foreground">{limitation}</span>
              </li>
            ))}
          </ul>
        </div>

        {isCurrentPlan ? (
          <Button className="w-full" disabled>
            Current Plan
          </Button>
        ) : isFree ? (
          <Button
            className="w-full"
            variant="outline"
            onClick={() => onPlanSelect?.(plan.name)}
          >
            Get Started
          </Button>
        ) : (
          <StripeButton
            plan={plan.name.toUpperCase()}
            variant={plan.popular ? 'gradient' : 'outline'}
            size="lg"
            className="w-full"
          >
            Choose {plan.name}
          </StripeButton>
        )}
      </CardContent>
    </Card>
  );
}
