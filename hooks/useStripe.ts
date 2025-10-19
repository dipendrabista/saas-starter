/**
 * Stripe React Hooks
 *
 * This module contains custom React hooks for Stripe operations.
 * Copy this file to your new project for easy Stripe integration in React components.
 */

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { getPriceId } from '@/lib/stripe';
import { logger } from '@/lib/logger';

interface UseStripeOptions {
  onSuccess?: (data: unknown) => void;
  onError?: (error: Error) => void;
}

export function useStripe(options: UseStripeOptions = {}) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleUpgrade = async (plan: string) => {
    if (!user?.email) {
      toast.error('Please sign in to upgrade your plan');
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
        options.onSuccess?.(data);
      } else {
        const error = new Error('Failed to create checkout session');
        toast.error(error.message);
        options.onError?.(error);
      }
    } catch (error) {
      logger.error('Error upgrading subscription:', error as Error);
      const err = error as Error;
      toast.error('Failed to upgrade subscription');
      options.onError?.(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleManageBilling = async (returnUrl?: string) => {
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
          returnUrl: returnUrl || window.location.href,
        }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
        options.onSuccess?.(data);
      } else {
        const error = new Error('Failed to open billing portal');
        toast.error(error.message);
        options.onError?.(error);
      }
    } catch (error) {
      logger.error('Error opening billing portal:', error as Error);
      const err = error as Error;
      toast.error('Failed to open billing portal');
      options.onError?.(err);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    handleUpgrade,
    handleManageBilling,
    isLoading,
    isAuthenticated: !!user?.email,
  };
}
