/**
 * Enhanced Plan Switcher Component
 *
 * A robust plan switcher with comprehensive validation and error handling.
 * Copy this file to your new project for enhanced plan switching.
 */

'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H3, P } from '@/components/common/Typography';
import { Check, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getPriceId, PLAN_CONFIG, calculateAnnualDiscount } from '@/lib/stripe';
import {
  validatePlanName,
  validatePlanUpgrade,
  validatePriceId,
  ERROR_MESSAGES,
} from '@/lib/stripe/validation';
import {
import { logger } from '@/lib/logger';
  showSuccessToast,
  showErrorToast,
  showInfoToast,
  showLoadingToast,
  dismissToast,
  showPlanSwitchPreview,
  handleNetworkError,
  handleSubscriptionError,
} from '@/lib/stripe/toasts';

interface EnhancedPlanSwitcherProps {
  currentPlan: string;
  onPlanSwitch?: (newPlan: string) => void;
  className?: string;
  showValidationErrors?: boolean;
  enablePreview?: boolean;
}

interface PlanSwitchPreview {
  prorationAmount: number;
  nextBillingDate: string;
  currency: string;
  amount: number;
}

export function EnhancedPlanSwitcher({
  currentPlan,
  onPlanSwitch,
  className,
  showValidationErrors = true,
  enablePreview = true,
}: EnhancedPlanSwitcherProps) {
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [selectedInterval, setSelectedInterval] = useState<'month' | 'year'>(
    'month'
  );
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<PlanSwitchPreview | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const plans = Object.entries(PLAN_CONFIG).filter(([key]) => key !== 'FREE');

  // Validate current plan
  useEffect(() => {
    if (!validatePlanName(currentPlan)) {
      setValidationErrors(['Invalid current plan']);
    } else {
      setValidationErrors([]);
    }
  }, [currentPlan]);

  const validatePlanSwitch = (planName: string, interval: 'month' | 'year') => {
    const errors: string[] = [];

    if (!validatePlanName(planName)) {
      errors.push('Invalid plan selected');
    }

    if (!validatePriceId(getPriceId(planName, interval))) {
      errors.push('Invalid price ID for selected plan');
    }

    const upgradeValidation = validatePlanUpgrade(currentPlan, planName);
    if (!upgradeValidation.isValid) {
      errors.push(upgradeValidation.error || 'Invalid plan switch');
    }

    return errors;
  };

  const handlePreview = async (
    planName: string,
    interval: 'month' | 'year'
  ) => {
    if (planName === currentPlan) return;

    // Validate before making request
    const errors = validatePlanSwitch(planName, interval);
    if (errors.length > 0) {
      setValidationErrors(errors);
      if (showValidationErrors) {
        showErrorToast('PLAN_SWITCH_FAILED', errors.join(', '));
      }
      return;
    }

    setIsLoading(true);
    setValidationErrors([]);

    try {
      const priceId = getPriceId(planName, interval);
      const response = await fetch(
        `/api/subscriptions/switch-plan?newPriceId=${priceId}`
      );
      const data = await response.json();

      if (response.ok && data.preview) {
        setPreview(data.preview);
        showPlanSwitchPreview(
          currentPlan,
          planName,
          data.preview.prorationAmount
        );
      } else {
        throw new Error(data.error || 'Failed to get preview');
      }
    } catch (error) {
      logger.error('Error getting preview:', error as Error);
      setValidationErrors(['Failed to load plan preview']);

      if (error instanceof Error) {
        if (error.message.includes('network')) {
          handleNetworkError(error);
        } else {
          handleSubscriptionError(error);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwitchPlan = async () => {
    if (!selectedPlan || selectedPlan === currentPlan) return;

    // Final validation
    const errors = validatePlanSwitch(selectedPlan, selectedInterval);
    if (errors.length > 0) {
      setValidationErrors(errors);
      showErrorToast('PLAN_SWITCH_FAILED', errors.join(', '));
      return;
    }

    setIsLoading(true);
    let loadingToastId: string | number | undefined;

    try {
      loadingToastId = showLoadingToast(
        'Switching plan...',
        'Please wait while we update your subscription'
      );

      const priceId = getPriceId(selectedPlan, selectedInterval);
      const response = await fetch('/api/subscriptions/switch-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newPriceId: priceId,
          prorationBehavior: 'create_prorations',
        }),
      });

      const data = await response.json();

      if (response.ok) {
        if (loadingToastId) {
          dismissToast(loadingToastId);
        }

        showSuccessToast('PLAN_SWITCHED');
        onPlanSwitch?.(selectedPlan);
        setSelectedPlan('');
        setPreview(null);
        setValidationErrors([]);
      } else {
        throw new Error(data.error || 'Failed to switch plan');
      }
    } catch (error) {
      if (loadingToastId) {
        dismissToast(loadingToastId);
      }

      logger.error('Error switching plan:', error as Error);
      setValidationErrors(['Failed to switch plan']);

      if (error instanceof Error) {
        if (error.message.includes('network')) {
          handleNetworkError(error);
        } else {
          handleSubscriptionError(error);
        }
      }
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
      {/* Validation Errors */}
      {showValidationErrors && validationErrors.length > 0 && (
        <Card className="border-destructive bg-destructive/5">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2 text-destructive">
              <AlertCircle className="h-4 w-4" />
              <div>
                <p className="font-medium">Validation Errors:</p>
                <ul className="text-sm mt-2">
                  {validationErrors.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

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
            disabled={isLoading}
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
                !isCurrentPlan && !isLoading && 'hover:shadow-md',
                isLoading && 'opacity-50 cursor-not-allowed'
              )}
              onClick={() => {
                if (!isCurrentPlan && !isLoading && enablePreview) {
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
