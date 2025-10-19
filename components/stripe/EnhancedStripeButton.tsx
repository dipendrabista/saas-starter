/**
 * Enhanced Stripe Button Component
 *
 * A robust button component with comprehensive validation and error handling.
 * Copy this file to your new project for enhanced Stripe operations.
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/common/Button';
import { useStripe } from '@/hooks/useStripe';
import { cn } from '@/lib/utils';
import {
  validatePlanName,
  validateEmail,
  ERROR_MESSAGES,
} from '@/lib/stripe/validation';
import {
import { logger } from '@/lib/logger';
  showSuccessToast,
  showErrorToast,
  showLoadingToast,
  dismissToast,
  handleAsyncOperation,
  handleNetworkError,
  handlePaymentError,
} from '@/lib/stripe/toasts';

interface EnhancedStripeButtonProps {
  plan: string;
  children: React.ReactNode;
  variant?: 'default' | 'outline' | 'gradient';
  size?: 'default' | 'sm' | 'lg' | 'xl';
  className?: string;
  disabled?: boolean;
  onSuccess?: (data: unknown) => void;
  onError?: (error: Error) => void;
  validateBeforeSubmit?: boolean;
  showLoadingState?: boolean;
}

export function EnhancedStripeButton({
  plan,
  children,
  variant = 'default',
  size = 'default',
  className,
  disabled = false,
  onSuccess,
  onError,
  validateBeforeSubmit = true,
  showLoadingState = true,
}: EnhancedStripeButtonProps) {
  const { handleUpgrade, isLoading, isAuthenticated } = useStripe({
    onSuccess,
    onError,
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const validateInput = () => {
    if (!validatePlanName(plan)) {
      showErrorToast(
        'SUBSCRIPTION_CREATION_FAILED',
        ERROR_MESSAGES.INVALID_PLAN
      );
      return false;
    }
    return true;
  };

  const handleClick = async () => {
    if (!isAuthenticated) {
      showErrorToast('UNAUTHORIZED', 'Please sign in to continue');
      return;
    }

    if (validateBeforeSubmit && !validateInput()) {
      return;
    }

    setIsProcessing(true);
    let loadingToastId: string | number | undefined;

    try {
      if (showLoadingState) {
        loadingToastId = showLoadingToast(
          'Processing payment...',
          'Please wait while we set up your subscription'
        );
      }

      await handleUpgrade(plan);

      if (loadingToastId) {
        dismissToast(loadingToastId);
      }

      showSuccessToast('SUBSCRIPTION_CREATED');
      onSuccess?.({ plan });
    } catch (error) {
      if (loadingToastId) {
        dismissToast(loadingToastId);
      }

      logger.error('Payment error:', error as Error);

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
      setIsProcessing(false);
    }
  };

  const isButtonDisabled = disabled || isLoading || isProcessing;

  return (
    <Button
      variant={variant}
      size={size}
      className={cn(className)}
      onClick={handleClick}
      disabled={isButtonDisabled}
      aria-label={`Upgrade to ${plan} plan`}
    >
      {isProcessing || isLoading ? (
        <>
          <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          Processing...
        </>
      ) : (
        children
      )}
    </Button>
  );
}
