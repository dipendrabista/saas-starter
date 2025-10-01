/**
 * Stripe Module Index
 *
 * This is the main entry point for the Stripe module.
 * Import everything you need from this file in your new project.
 */

// Export configuration
export {
  STRIPE_CONFIG,
  PLAN_CONFIG,
  getPriceId,
  getPlanFromPriceId,
} from './config';

// Export client
export { stripe, default as StripeClient } from './client';

// Export types
export type {
  Subscription,
  PlanDetails,
  CreateCheckoutSessionParams,
  CreateBillingPortalParams,
  SubscriptionUpdateParams,
  WebhookEvent,
  StripeSubscriptionStatus,
  PlanName,
  SubscriptionAction,
  PaymentMethod,
  PlanSwitchPreview,
} from './types';

// Export utilities
export {
  createStripeCustomer,
  createCheckoutSession,
  createBillingPortalSession,
  cancelSubscription,
  reactivateSubscription,
  getSubscription,
  getCustomer,
  updateCustomer,
  createPaymentIntent,
  verifyWebhookSignature,
  formatPrice,
  getPlanFeatures,
  getPlanPrice,
  canAccessFeature,
  switchSubscriptionPlan,
  retryFailedPayment,
  getUpcomingInvoice,
  createSubscriptionWithTrial,
  updateSubscriptionPaymentMethod,
  getCustomerPaymentMethods,
  detachPaymentMethod,
} from './utils';

// Export validation
export {
  validatePlanName,
  validateEmail,
  validatePriceId,
  validateCustomerId,
  validateSubscriptionId,
  validateCheckoutSession,
  validatePlanSwitch,
  validatePaymentMethodAction,
  validateRetryPayment,
  validatePlanUpgrade,
  validatePaymentMethodRemoval,
  validateRateLimit,
  sanitizeEmail,
  sanitizeName,
  sanitizeMetadata,
  ERROR_MESSAGES,
} from './validation';

// Export toast system
export {
  showSuccessToast,
  showErrorToast,
  showWarningToast,
  showInfoToast,
  showLoadingToast,
  dismissToast,
  showActionToast,
  handleAsyncOperation,
  showValidationError,
  handleNetworkError,
  handlePaymentError,
  handleSubscriptionError,
  showPlanSwitchPreview,
  showPaymentMethodToast,
  SUCCESS_MESSAGES,
  ERROR_MESSAGES_DETAILED,
  WARNING_MESSAGES,
  INFO_MESSAGES,
} from './toasts';

// Export database operations
export {
  getUserSubscription,
  getUserSubscriptionByEmail,
  createUserSubscription,
  updateUserSubscription,
  cancelUserSubscription,
  getPlanByName,
  getAllPlans,
  createPlan,
  createAuditLog,
  getAuditLogs,
  createNotification,
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getSubscriptionAnalytics,
  getUserAnalytics,
  updateUserPaymentMethod,
  recordPaymentFailure,
  resetPaymentFailure,
  canUserAccessFeature,
  getUserUsage,
  processWebhookEvent,
  cleanupExpiredData,
} from './database';

// Export webhook handlers
export {
  handleWebhookEvent,
  handleCheckoutSessionCompleted,
  handleSubscriptionCreated,
  handleSubscriptionUpdated,
  handleSubscriptionDeleted,
  handleInvoicePaymentSucceeded,
  handleInvoicePaymentFailed,
} from './webhooks';
