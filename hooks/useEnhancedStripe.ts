/**
 * Enhanced Stripe Hook
 *
 * A robust hook with comprehensive validation and error handling.
 * Copy this file to your new project for enhanced Stripe operations.
 */

'use client';

import { useState, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import {
  validatePlanName,
  validateEmail,
  validatePriceId,
  ERROR_MESSAGES,
} from '@/lib/stripe/validation';
import {
import { logger } from '@/lib/logger';
  showSuccessToast,
  showErrorToast,
  showLoadingToast,
  dismissToast,
  handleNetworkError,
  handlePaymentError,
  handleSubscriptionError,
} from '@/lib/stripe/toasts';

interface UseEnhancedStripeOptions {
  onSuccess?: (data: unknown) => void;
  onError?: (error: Error) => void;
  validateBeforeSubmit?: boolean;
  showLoadingState?: boolean;
}

export function useEnhancedStripe(options: UseEnhancedStripeOptions = {}) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    onSuccess,
    onError,
    validateBeforeSubmit = true,
    showLoadingState = true,
  } = options;

  const validateUser = useCallback(() => {
    if (!user?.email) {
      showErrorToast('UNAUTHORIZED', 'Please sign in to continue');
      return false;
    }

    if (!validateEmail(user.email)) {
      showErrorToast('VALIDATION_ERROR', 'Invalid email address');
      return false;
    }

    return true;
  }, [user]);

  const validatePlan = useCallback((plan: string) => {
    if (!validatePlanName(plan)) {
      showErrorToast(
        'SUBSCRIPTION_CREATION_FAILED',
        ERROR_MESSAGES.INVALID_PLAN
      );
      return false;
    }
    return true;
  }, []);

  const handleUpgrade = useCallback(
    async (plan: string) => {
      if (!validateUser()) {
        return;
      }

      if (validateBeforeSubmit && !validatePlan(plan)) {
        return;
      }

      setIsLoading(true);
      setError(null);
      let loadingToastId: string | number | undefined;

      try {
        if (showLoadingState) {
          loadingToastId = showLoadingToast(
            'Processing payment...',
            'Please wait while we set up your subscription'
          );
        }

        const response = await fetch(
          '/api/subscriptions/create-checkout-session',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              plan: plan.toUpperCase(),
              priceId: getPriceId(plan),
            }),
          }
        );

        const data = await response.json();

        if (response.ok && data.url) {
          if (loadingToastId) {
            dismissToast(loadingToastId);
          }

          showSuccessToast('SUBSCRIPTION_CREATED');
          onSuccess?.(data);

          // Redirect to Stripe checkout
          window.location.href = data.url;
        } else {
          throw new Error(data.error || 'Failed to create checkout session');
        }
      } catch (error) {
        if (loadingToastId) {
          dismissToast(loadingToastId);
        }

        logger.error('Error during upgrade:', error as Error);
        const errorMessage =
          error instanceof Error ? error.message : 'Unknown error';
        setError(errorMessage);

        if (error instanceof Error) {
          if (
            error.message.includes('network') ||
            error.message.includes('fetch')
          ) {
            handleNetworkError(error);
          } else if (
            error.message.includes('card') ||
            error.message.includes('payment')
          ) {
            handlePaymentError(error);
          } else {
            showErrorToast('SUBSCRIPTION_CREATION_FAILED', error.message);
          }
        } else {
          showErrorToast('SUBSCRIPTION_CREATION_FAILED');
        }

        onError?.(error instanceof Error ? error : new Error('Unknown error'));
      } finally {
        setIsLoading(false);
      }
    },
    [
      validateUser,
      validatePlan,
      validateBeforeSubmit,
      showLoadingState,
      onSuccess,
      onError,
    ]
  );

  const handleManageBilling = useCallback(async () => {
    if (!validateUser()) {
      return;
    }

    setIsLoading(true);
    setError(null);
    let loadingToastId: string | number | undefined;

    try {
      if (showLoadingState) {
        loadingToastId = showLoadingToast(
          'Opening billing portal...',
          'Please wait while we redirect you'
        );
      }

      const response = await fetch('/api/subscriptions/billing-portal', {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok && data.url) {
        if (loadingToastId) {
          dismissToast(loadingToastId);
        }

        showSuccessToast('BILLING_PORTAL_OPENED');
        onSuccess?.(data);

        // Redirect to billing portal
        window.location.href = data.url;
      } else {
        throw new Error(data.error || 'Failed to open billing portal');
      }
    } catch (error) {
      if (loadingToastId) {
        dismissToast(loadingToastId);
      }

      logger.error('Error opening billing portal:', error as Error);
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      setError(errorMessage);

      if (error instanceof Error) {
        if (error.message.includes('network')) {
          handleNetworkError(error);
        } else {
          showErrorToast('BILLING_PORTAL_FAILED', error.message);
        }
      } else {
        showErrorToast('BILLING_PORTAL_FAILED');
      }

      onError?.(error instanceof Error ? error : new Error('Unknown error'));
    } finally {
      setIsLoading(false);
    }
  }, [validateUser, showLoadingState, onSuccess, onError]);

  const handleRetryPayment = useCallback(
    async (invoiceId: string) => {
      if (!validateUser()) {
        return;
      }

      setIsLoading(true);
      setError(null);
      let loadingToastId: string | number | undefined;

      try {
        if (showLoadingState) {
          loadingToastId = showLoadingToast(
            'Retrying payment...',
            'Please wait while we process your payment'
          );
        }

        const response = await fetch('/api/subscriptions/retry-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ invoiceId }),
        });

        const data = await response.json();

        if (response.ok) {
          if (loadingToastId) {
            dismissToast(loadingToastId);
          }

          showSuccessToast('PAYMENT_RETRY_SUCCESS');
          onSuccess?.(data);
        } else {
          throw new Error(data.error || 'Failed to retry payment');
        }
      } catch (error) {
        if (loadingToastId) {
          dismissToast(loadingToastId);
        }

        logger.error('Error retrying payment:', error as Error);
        const errorMessage =
          error instanceof Error ? error.message : 'Unknown error';
        setError(errorMessage);

        if (error instanceof Error) {
          if (error.message.includes('network')) {
            handleNetworkError(error);
          } else if (
            error.message.includes('card') ||
            error.message.includes('payment')
          ) {
            handlePaymentError(error);
          } else {
            showErrorToast('PAYMENT_RETRY_FAILED', error.message);
          }
        } else {
          showErrorToast('PAYMENT_RETRY_FAILED');
        }

        onError?.(error instanceof Error ? error : new Error('Unknown error'));
      } finally {
        setIsLoading(false);
      }
    },
    [validateUser, showLoadingState, onSuccess, onError]
  );

  const handleSwitchPlan = useCallback(
    async (
      newPriceId: string,
      prorationBehavior:
        | 'create_prorations'
        | 'none'
        | 'always_invoice' = 'create_prorations'
    ) => {
      if (!validateUser()) {
        return;
      }

      if (!validatePriceId(newPriceId)) {
        showErrorToast('PLAN_SWITCH_FAILED', ERROR_MESSAGES.INVALID_PLAN);
        return;
      }

      setIsLoading(true);
      setError(null);
      let loadingToastId: string | number | undefined;

      try {
        if (showLoadingState) {
          loadingToastId = showLoadingToast(
            'Switching plan...',
            'Please wait while we update your subscription'
          );
        }

        const response = await fetch('/api/subscriptions/switch-plan', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            newPriceId,
            prorationBehavior,
          }),
        });

        const data = await response.json();

        if (response.ok) {
          if (loadingToastId) {
            dismissToast(loadingToastId);
          }

          showSuccessToast('PLAN_SWITCHED');
          onSuccess?.(data);
        } else {
          throw new Error(data.error || 'Failed to switch plan');
        }
      } catch (error) {
        if (loadingToastId) {
          dismissToast(loadingToastId);
        }

        logger.error('Error switching plan:', error as Error);
        const errorMessage =
          error instanceof Error ? error.message : 'Unknown error';
        setError(errorMessage);

        if (error instanceof Error) {
          if (error.message.includes('network')) {
            handleNetworkError(error);
          } else {
            handleSubscriptionError(error);
          }
        } else {
          showErrorToast('PLAN_SWITCH_FAILED');
        }

        onError?.(error instanceof Error ? error : new Error('Unknown error'));
      } finally {
        setIsLoading(false);
      }
    },
    [validateUser, showLoadingState, onSuccess, onError]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    handleUpgrade,
    handleManageBilling,
    handleRetryPayment,
    handleSwitchPlan,
    isLoading,
    error,
    clearError,
    isAuthenticated: !!session?.user,
    user: session?.user,
  };
}

// Helper function to get price ID (this should be imported from your config)
function getPriceId(plan: string): string {
  // This should match your actual price ID mapping
  const priceIds: Record<string, string> = {
    PRO: 'price_test_pro_monthly',
    ENTERPRISE: 'price_test_enterprise_monthly',
  };
  return priceIds[plan.toUpperCase()] || '';
}
