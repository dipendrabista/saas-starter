/**
 * Plan Switcher Component
 *
 * A component for switching between subscription plans with proration preview.
 * Copy this file to your new project for plan switching functionality.
 */

'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H3, P } from '@/components/common/Typography';
import { Check, ArrowRight, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { getPriceId, PLAN_CONFIG, calculateAnnualDiscount } from '@/lib/stripe';
import { logger } from '@/lib/logger';

interface PlanSwitcherProps {
  currentPlan: string;
  onPlanSwitch?: (newPlan: string) => void;
  className?: string;
}

export function PlanSwitcher({
  currentPlan,
  onPlanSwitch,
  className,
}: PlanSwitcherProps) {
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [selectedInterval, setSelectedInterval] = useState<'month' | 'year'>(
    'month'
  );
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<any>(null);

  const plans = Object.entries(PLAN_CONFIG).filter(([key]) => key !== 'FREE');

  const handlePreview = async (
    planName: string,
    interval: 'month' | 'year'
  ) => {
    if (planName === currentPlan) return;

    setIsLoading(true);
    try {
      const priceId = getPriceId(planName, interval);
      const response = await fetch(
        `/api/subscriptions/switch-plan?newPriceId=${priceId}`
      );
      const data = await response.json();

      if (data.preview) {
        setPreview(data.preview);
      }
    } catch (error) {
      logger.error('Error getting preview:', error as Error);
      toast.error('Failed to get plan preview');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwitchPlan = async () => {
    if (!selectedPlan || selectedPlan === currentPlan) return;

    setIsLoading(true);
    try {
      const priceId = getPriceId(selectedPlan, selectedInterval);
      const response = await fetch('/api/subscriptions/switch-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPriceId: priceId }),
      });

      if (response.ok) {
        toast.success('Plan switched successfully!');
        onPlanSwitch?.(selectedPlan);
        setSelectedPlan('');
        setPreview(null);
      } else {
        toast.error('Failed to switch plan');
      }
    } catch (error) {
      logger.error('Error switching plan:', error as Error);
      toast.error('Failed to switch plan');
    } finally {
      setIsLoading(false);
    }
  };

  const getPlanPrice = (planName: string, interval: 'month' | 'year') => {
    const plan = PLAN_CONFIG[planName as keyof typeof PLAN_CONFIG];
    if (!plan) return 0;

    return interval === 'year' ? plan.annualPrice : plan.price;
  };

  const getSavings = (planName: string) => {
    const plan = PLAN_CONFIG[planName as keyof typeof PLAN_CONFIG];
    if (!plan) return 0;

    const monthlyTotal = plan.price * 12;
    const annualPrice = plan.annualPrice;
    return monthlyTotal - annualPrice;
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Interval Toggle */}
      <div className="flex items-center justify-center space-x-4">
        <span
          className={cn(
            'text-sm font-medium cursor-pointer transition-colors',
            selectedInterval === 'month'
              ? 'text-primary'
              : 'text-muted-foreground'
          )}
          onClick={() => setSelectedInterval('month')}
        >
          Monthly
        </span>
        <div className="relative">
          <button
            className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary transition-colors"
            onClick={() =>
              setSelectedInterval((prev) =>
                prev === 'month' ? 'year' : 'month'
              )
            }
          >
            <span
              className={cn(
                'inline-block h-4 w-4 transform rounded-full bg-background transition-transform',
                selectedInterval === 'year' ? 'translate-x-6' : 'translate-x-1'
              )}
            />
          </button>
        </div>
        <span
          className={cn(
            'text-sm font-medium cursor-pointer transition-colors',
            selectedInterval === 'year'
              ? 'text-primary'
              : 'text-muted-foreground'
          )}
          onClick={() => setSelectedInterval('year')}
        >
          Yearly
          {selectedInterval === 'year' && (
            <span className="ml-1 text-xs bg-green-500/100/20 text-green-800 px-2 py-1 rounded-full">
              Save 20%
            </span>
          )}
        </span>
      </div>

      {/* Plan Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {plans.map(([planKey, plan]) => {
          const isCurrentPlan = planKey === currentPlan;
          const isSelected = selectedPlan === planKey;
          const price = getPlanPrice(planKey, selectedInterval);
          const savings = selectedInterval === 'year' ? getSavings(planKey) : 0;

          return (
            <Card
              key={planKey}
              className={cn(
                'cursor-pointer transition-all duration-200',
                isCurrentPlan && 'ring-2 ring-primary bg-primary/5',
                isSelected && 'ring-2 ring-accent bg-accent/5',
                !isCurrentPlan && 'hover:shadow-md'
              )}
              onClick={() => {
                if (!isCurrentPlan) {
                  setSelectedPlan(planKey);
                  handlePreview(planKey, selectedInterval);
                }
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{plan.name}</CardTitle>
                  {isCurrentPlan && (
                    <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full">
                      Current
                    </span>
                  )}
                </div>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-2">
                  <span className="text-2xl font-bold text-foreground">${price}</span>
                  <span className="text-muted-foreground">
                    /{selectedInterval === 'year' ? 'year' : 'month'}
                  </span>
                  {savings > 0 && (
                    <div className="text-sm text-green-600 dark:text-green-400">
                      Save ${savings}/year
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-1 text-sm">
                  {plan.features.slice(0, 3).map((feature) => (
                    <li key={feature} className="flex items-center space-x-2">
                      <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Preview and Switch Button */}
      {preview && selectedPlan && selectedPlan !== currentPlan && (
        <Card className="border-accent bg-accent/5">
          <CardHeader>
            <CardTitle className="text-lg">Plan Switch Preview</CardTitle>
            <CardDescription>
              Here's what will happen when you switch to{' '}
              {PLAN_CONFIG[selectedPlan as keyof typeof PLAN_CONFIG]?.name}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Proration Amount:</span>
                <div className="font-medium">
                  ${(preview.prorationAmount / 100).toFixed(2)}
                </div>
              </div>
              <div>
                <span className="text-muted-foreground">
                  Next Billing Date:
                </span>
                <div className="font-medium">
                  {new Date(preview.nextBillingDate).toLocaleDateString()}
                </div>
              </div>
            </div>

            <Button
              onClick={handleSwitchPlan}
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Switching Plan...
                </>
              ) : (
                <>
                  Switch to{' '}
                  {PLAN_CONFIG[selectedPlan as keyof typeof PLAN_CONFIG]?.name}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
