/**
 * Stripe Toast Messages Module
 *
 * Comprehensive toast messages for all Stripe operations.
 * Copy this file to your new project for consistent messaging.
 */

import { toast } from 'sonner';
import { ERROR_MESSAGES } from './validation';

// Toast message types
export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading';

// Toast message interface
export interface ToastMessage {
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Success messages
export const SUCCESS_MESSAGES = {
  SUBSCRIPTION_CREATED: {
    title: 'Subscription Created!',
    description:
      'Welcome to your new plan. You can start using all features immediately.',
  },
  PLAN_SWITCHED: {
    title: 'Plan Switched Successfully!',
    description:
      'Your subscription has been updated. Changes will take effect immediately.',
  },
  PAYMENT_METHOD_ADDED: {
    title: 'Payment Method Added!',
    description: 'Your new payment method has been saved and is ready to use.',
  },
  PAYMENT_METHOD_UPDATED: {
    title: 'Payment Method Updated!',
    description: 'Your default payment method has been changed successfully.',
  },
  PAYMENT_METHOD_REMOVED: {
    title: 'Payment Method Removed!',
    description: 'The payment method has been removed from your account.',
  },
  PAYMENT_RETRY_SUCCESS: {
    title: 'Payment Successful!',
    description: 'Your payment has been processed successfully.',
  },
  SUBSCRIPTION_CANCELLED: {
    title: 'Subscription Cancelled',
    description:
      'Your subscription will remain active until the end of your billing period.',
  },
  SUBSCRIPTION_REACTIVATED: {
    title: 'Subscription Reactivated!',
    description:
      'Your subscription has been reactivated and will continue as normal.',
  },
  BILLING_PORTAL_OPENED: {
    title: 'Billing Portal Opened',
    description: 'You can now manage your subscription and payment methods.',
  },
  TRIAL_EXTENDED: {
    title: 'Trial Extended!',
    description: 'Your trial period has been extended. Enjoy the extra time!',
  },
} as const;

// Error messages
export const ERROR_MESSAGES_DETAILED = {
  SUBSCRIPTION_CREATION_FAILED: {
    title: 'Subscription Failed',
    description:
      "We couldn't create your subscription. Please try again or contact support.",
  },
  PLAN_SWITCH_FAILED: {
    title: 'Plan Switch Failed',
    description:
      "We couldn't switch your plan. Please check your payment method and try again.",
  },
  PAYMENT_METHOD_ADD_FAILED: {
    title: 'Payment Method Failed',
    description:
      "We couldn't add your payment method. Please check your card details.",
  },
  PAYMENT_METHOD_UPDATE_FAILED: {
    title: 'Update Failed',
    description: "We couldn't update your payment method. Please try again.",
  },
  PAYMENT_METHOD_REMOVE_FAILED: {
    title: 'Removal Failed',
    description: "We couldn't remove the payment method. Please try again.",
  },
  PAYMENT_RETRY_FAILED: {
    title: 'Payment Retry Failed',
    description:
      "We couldn't process your payment. Please update your payment method.",
  },
  SUBSCRIPTION_CANCEL_FAILED: {
    title: 'Cancellation Failed',
    description:
      "We couldn't cancel your subscription. Please contact support.",
  },
  SUBSCRIPTION_REACTIVATE_FAILED: {
    title: 'Reactivation Failed',
    description:
      "We couldn't reactivate your subscription. Please contact support.",
  },
  BILLING_PORTAL_FAILED: {
    title: 'Billing Portal Failed',
    description: "We couldn't open the billing portal. Please try again.",
  },
  NETWORK_ERROR: {
    title: 'Connection Error',
    description: 'Please check your internet connection and try again.',
  },
  VALIDATION_ERROR: {
    title: 'Invalid Input',
    description: 'Please check your input and try again.',
  },
  RATE_LIMITED: {
    title: 'Too Many Requests',
    description: 'Please wait a moment before trying again.',
  },
  UNAUTHORIZED: {
    title: 'Access Denied',
    description: "You don't have permission to perform this action.",
  },
  SERVER_ERROR: {
    title: 'Server Error',
    description: 'Something went wrong on our end. Please try again later.',
  },
} as const;

// Warning messages
export const WARNING_MESSAGES = {
  PAYMENT_METHOD_EXPIRING: {
    title: 'Payment Method Expiring Soon',
    description:
      'Your payment method expires this month. Please update it to avoid service interruption.',
  },
  SUBSCRIPTION_CANCELLING: {
    title: 'Subscription Ending Soon',
    description:
      'Your subscription will end at the end of your billing period.',
  },
  TRIAL_ENDING: {
    title: 'Trial Ending Soon',
    description:
      'Your trial period ends in 3 days. Upgrade to continue using the service.',
  },
  PAYMENT_FAILED: {
    title: 'Payment Failed',
    description:
      'Your payment could not be processed. Please update your payment method.',
  },
  QUOTA_EXCEEDED: {
    title: 'Quota Exceeded',
    description:
      "You've reached your plan's limits. Consider upgrading for more features.",
  },
} as const;

// Info messages
export const INFO_MESSAGES = {
  PLAN_SWITCH_PREVIEW: {
    title: 'Plan Switch Preview',
    description: "Here's what will happen when you switch plans.",
  },
  BILLING_CYCLE_INFO: {
    title: 'Billing Information',
    description: 'Your next billing date and amount.',
  },
  FEATURE_LIMIT: {
    title: 'Feature Limit Reached',
    description: "You've reached the limit for your current plan.",
  },
  UPGRADE_SUGGESTION: {
    title: 'Upgrade Available',
    description: 'Upgrade to unlock more features and higher limits.',
  },
} as const;

// Toast utility functions
export function showSuccessToast(
  messageKey: keyof typeof SUCCESS_MESSAGES,
  customDescription?: string
) {
  const message = SUCCESS_MESSAGES[messageKey];
  toast.success(message.title, {
    description: customDescription || message.description,
    duration: 5000,
  });
}

export function showErrorToast(
  messageKey: keyof typeof ERROR_MESSAGES_DETAILED,
  customDescription?: string
) {
  const message = ERROR_MESSAGES_DETAILED[messageKey];
  toast.error(message.title, {
    description: customDescription || message.description,
    duration: 7000,
  });
}

export function showWarningToast(
  messageKey: keyof typeof WARNING_MESSAGES,
  customDescription?: string
) {
  const message = WARNING_MESSAGES[messageKey];
  toast.warning(message.title, {
    description: customDescription || message.description,
    duration: 6000,
  });
}

export function showInfoToast(
  messageKey: keyof typeof INFO_MESSAGES,
  customDescription?: string
) {
  const message = INFO_MESSAGES[messageKey];
  toast.info(message.title, {
    description: customDescription || message.description,
    duration: 4000,
  });
}

export function showLoadingToast(title: string, description?: string) {
  return toast.loading(title, {
    description,
  });
}

export function dismissToast(toastId: string) {
  toast.dismiss(toastId);
}

// Custom toast with action
export function showActionToast(
  type: ToastType,
  title: string,
  description: string,
  actionLabel: string,
  actionCallback: () => void
) {
  toast[type](title, {
    description,
    action: {
      label: actionLabel,
      onClick: actionCallback,
    },
    duration: 8000,
  });
}

// Promise-based toast handling
export async function handleAsyncOperation<T>(
  operation: () => Promise<T>,
  loadingMessage: string,
  successMessage: keyof typeof SUCCESS_MESSAGES,
  errorMessage: keyof typeof ERROR_MESSAGES_DETAILED
): Promise<T> {
  const loadingToastId = showLoadingToast(loadingMessage);

  try {
    const result = await operation();
    dismissToast(loadingToastId);
    showSuccessToast(successMessage);
    return result;
  } catch (error) {
    dismissToast(loadingToastId);
    showErrorToast(
      errorMessage,
      error instanceof Error ? error.message : undefined
    );
    throw error;
  }
}

// Form validation toast
export function showValidationError(field: string, message: string) {
  toast.error('Validation Error', {
    description: `${field}: ${message}`,
    duration: 5000,
  });
}

// Network error handling
export function handleNetworkError(error: any) {
  if (error.code === 'NETWORK_ERROR' || error.message?.includes('network')) {
    showErrorToast('NETWORK_ERROR');
  } else if (error.status === 429) {
    showErrorToast('RATE_LIMITED');
  } else if (error.status === 401) {
    showErrorToast('UNAUTHORIZED');
  } else if (error.status >= 500) {
    showErrorToast('SERVER_ERROR');
  } else {
    showErrorToast('SUBSCRIPTION_CREATION_FAILED', error.message);
  }
}

// Payment-specific error handling
export function handlePaymentError(error: any) {
  if (error.type === 'card_error') {
    switch (error.code) {
      case 'card_declined':
        showErrorToast(
          'PAYMENT_RETRY_FAILED',
          'Your card was declined. Please try a different payment method.'
        );
        break;
      case 'expired_card':
        showErrorToast(
          'PAYMENT_METHOD_ADD_FAILED',
          'Your card has expired. Please use a different card.'
        );
        break;
      case 'incorrect_cvc':
        showErrorToast(
          'PAYMENT_METHOD_ADD_FAILED',
          'The CVC code is incorrect. Please check and try again.'
        );
        break;
      case 'processing_error':
        showErrorToast(
          'PAYMENT_RETRY_FAILED',
          'There was an error processing your card. Please try again.'
        );
        break;
      default:
        showErrorToast('PAYMENT_RETRY_FAILED', error.message);
    }
  } else if (error.type === 'rate_limit_error') {
    showErrorToast('RATE_LIMITED');
  } else {
    showErrorToast('PAYMENT_RETRY_FAILED', error.message);
  }
}

// Subscription-specific error handling
export function handleSubscriptionError(error: any) {
  if (error.type === 'invalid_request_error') {
    showErrorToast('PLAN_SWITCH_FAILED', 'Invalid request. Please try again.');
  } else if (error.type === 'api_error') {
    showErrorToast('SERVER_ERROR', 'Server error. Please try again later.');
  } else {
    showErrorToast('PLAN_SWITCH_FAILED', error.message);
  }
}

// Toast for plan switch preview
export function showPlanSwitchPreview(
  currentPlan: string,
  newPlan: string,
  prorationAmount: number
) {
  const isUpgrade =
    ['FREE', 'PRO', 'ENTERPRISE'].indexOf(newPlan) >
    ['FREE', 'PRO', 'ENTERPRISE'].indexOf(currentPlan);
  const action = isUpgrade ? 'upgrade' : 'downgrade';

  toast.info('Plan Switch Preview', {
    description: `You're about to ${action} from ${currentPlan} to ${newPlan}. Proration: $${(prorationAmount / 100).toFixed(2)}`,
    duration: 6000,
  });
}

// Toast for payment method management
export function showPaymentMethodToast(
  action: 'added' | 'removed' | 'updated',
  methodType: string
) {
  const messages = {
    added: 'Payment method added successfully',
    removed: 'Payment method removed successfully',
    updated: 'Payment method updated successfully',
  };

  toast.success('Payment Method', {
    description: messages[action],
    duration: 4000,
  });
}
