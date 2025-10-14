/**
 * Enhanced Toast Notification System
 * 
 * Extends Sonner toast with more options and presets
 */

import { toast as sonnerToast } from 'sonner';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Info,
  Loader2,
  Rocket,
  Zap,
  Heart,
  Star,
  TrendingUp,
} from 'lucide-react';

export interface ToastOptions {
  title?: string;
  description?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  icon?: React.ReactNode;
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
}

// Enhanced toast with better defaults and presets
export const toast = {
  // Success toast
  success: (message: string, options?: ToastOptions) => {
    return sonnerToast.success(message, {
      description: options?.description,
      duration: options?.duration || 4000,
      action: options?.action,
      icon: options?.icon || <CheckCircle2 className="h-5 w-5" />,
    });
  },

  // Error toast
  error: (message: string, options?: ToastOptions) => {
    return sonnerToast.error(message, {
      description: options?.description,
      duration: options?.duration || 6000,
      action: options?.action,
      icon: options?.icon || <XCircle className="h-5 w-5" />,
    });
  },

  // Warning toast
  warning: (message: string, options?: ToastOptions) => {
    return sonnerToast.warning(message, {
      description: options?.description,
      duration: options?.duration || 5000,
      action: options?.action,
      icon: options?.icon || <AlertCircle className="h-5 w-5" />,
    });
  },

  // Info toast
  info: (message: string, options?: ToastOptions) => {
    return sonnerToast.info(message, {
      description: options?.description,
      duration: options?.duration || 4000,
      action: options?.action,
      icon: options?.icon || <Info className="h-5 w-5" />,
    });
  },

  // Loading toast
  loading: (message: string, options?: ToastOptions) => {
    return sonnerToast.loading(message, {
      description: options?.description,
      icon: options?.icon || <Loader2 className="h-5 w-5 animate-spin" />,
    });
  },

  // Promise toast (auto-resolves based on promise)
  promise: <T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: any) => string);
    },
    options?: ToastOptions
  ) => {
    return sonnerToast.promise(promise, {
      loading: messages.loading,
      success: messages.success,
      error: messages.error,
      duration: options?.duration,
    });
  },

  // Custom toast
  custom: (message: string, options?: ToastOptions) => {
    return sonnerToast(message, {
      description: options?.description,
      duration: options?.duration || 4000,
      action: options?.action,
      icon: options?.icon,
    });
  },

  // Dismiss specific toast
  dismiss: (toastId?: string | number) => {
    sonnerToast.dismiss(toastId);
  },

  // Dismiss all toasts
  dismissAll: () => {
    sonnerToast.dismiss();
  },
};

// Predefined toast messages
export const toastPresets = {
  // Save operations
  saved: () => toast.success('Changes saved successfully'),
  saveError: () => toast.error('Failed to save changes', {
    description: 'Please try again or contact support',
    action: { label: 'Retry', onClick: () => window.location.reload() },
  }),

  // Delete operations
  deleted: (itemName: string = 'Item') => toast.success(`${itemName} deleted successfully`),
  deleteError: () => toast.error('Failed to delete', {
    description: 'Please try again later',
  }),

  // Create operations
  created: (itemName: string = 'Item') => toast.success(`${itemName} created successfully`),
  createError: () => toast.error('Failed to create', {
    description: 'Please check your input and try again',
  }),

  // Update operations
  updated: (itemName: string = 'Item') => toast.success(`${itemName} updated successfully`),
  updateError: () => toast.error('Failed to update', {
    description: 'Please try again later',
  }),

  // Upload operations
  uploaded: () => toast.success('File uploaded successfully'),
  uploadError: () => toast.error('Upload failed', {
    description: 'Please check file size and format',
  }),

  // Authentication
  loginSuccess: () => toast.success('Welcome back!', {
    icon: <Rocket className="h-5 w-5" />,
  }),
  logoutSuccess: () => toast.success('Logged out successfully'),
  authError: () => toast.error('Authentication failed', {
    description: 'Please check your credentials',
  }),

  // Network errors
  networkError: () => toast.error('Network error', {
    description: 'Please check your connection and try again',
    action: { label: 'Retry', onClick: () => window.location.reload() },
  }),

  // Permissions
  permissionDenied: () => toast.error('Permission denied', {
    description: "You don't have access to this feature",
  }),

  // Copy operations
  copied: () => toast.success('Copied to clipboard', {
    duration: 2000,
  }),

  // Invitations
  inviteSent: () => toast.success('Invitation sent', {
    description: 'The user will receive an email shortly',
  }),

  // Subscription
  subscriptionActive: () => toast.success('Subscription activated', {
    icon: <Star className="h-5 w-5" />,
  }),
  subscriptionCancelled: () => toast.warning('Subscription cancelled', {
    description: 'Your access will end at the end of the billing period',
  }),

  // Performance
  performanceWarning: () => toast.warning('Performance may be affected', {
    description: 'Large dataset detected',
  }),

  // Feature announcements
  newFeature: (featureName: string) => toast.info(`New: ${featureName}`, {
    icon: <Zap className="h-5 w-5" />,
    duration: 6000,
  }),

  // Achievements
  achievement: (message: string) => toast.success(message, {
    icon: <TrendingUp className="h-5 w-5" />,
  }),

  // Love it!
  thanks: () => toast.success('Thank you!', {
    icon: <Heart className="h-5 w-5" />,
    duration: 3000,
  }),
};

// Toast queue for bulk operations
export class ToastQueue {
  private toasts: Array<() => void> = [];
  private isProcessing = false;
  private delay = 300; // ms between toasts

  add(toastFn: () => void) {
    this.toasts.push(toastFn);
    if (!this.isProcessing) {
      this.process();
    }
  }

  private async process() {
    this.isProcessing = true;

    while (this.toasts.length > 0) {
      const toastFn = this.toasts.shift();
      if (toastFn) {
        toastFn();
        await new Promise((resolve) => setTimeout(resolve, this.delay));
      }
    }

    this.isProcessing = false;
  }

  clear() {
    this.toasts = [];
    this.isProcessing = false;
  }
}

// Export for easy usage
export { sonnerToast as originalToast };
export default toast;

