/**
 * Subscription React Hook
 *
 * This hook manages subscription state and operations.
 * Copy this file to your new project for subscription management.
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import type { Subscription } from '@/lib/stripe';
import { logger } from '@/lib/logger';

export function useSubscription() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSubscription = async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/subscriptions');
      if (response.ok) {
        const data = await response.json();
        setSubscription(data.subscription);
      }
    } catch (error) {
      logger.error('Error fetching subscription:', error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateSubscription = async (action: 'cancel' | 'reactivate') => {
    if (!subscription) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/subscriptions', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action }),
      });

      if (response.ok) {
        setSubscription({
          ...subscription,
          cancelAtPeriodEnd: action === 'cancel',
        });

        const message =
          action === 'cancel'
            ? 'Subscription will be canceled at the end of the current period'
            : 'Subscription reactivated successfully';

        toast.success(message);
      } else {
        toast.error(`Failed to ${action} subscription`);
      }
    } catch (error) {
      logger.error(`Error ${action}ing subscription:`, error as Error);
      toast.error(`Failed to ${action} subscription`);
    } finally {
      setIsLoading(false);
    }
  };

  const cancelSubscription = () => updateSubscription('cancel');
  const reactivateSubscription = () => updateSubscription('reactivate');

  useEffect(() => {
    fetchSubscription();
  }, [isAuthenticated]);

  return {
    subscription,
    isLoading,
    isAuthenticated,
    cancelSubscription,
    reactivateSubscription,
    refetch: fetchSubscription,
  };
}
