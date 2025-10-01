# 🛡️ Validation & Error Handling Guide

This guide covers the comprehensive validation and error handling system implemented in the Stripe payment module.

## 📋 Overview

The validation system provides:

- **Input validation** using Zod schemas
- **Business logic validation** for plan upgrades/downgrades
- **Error message management** with consistent messaging
- **Toast notifications** for user feedback
- **Network error handling** with retry logic
- **Payment error recovery** with specific error types

## 🔧 Validation System

### Core Validation Schemas

```typescript
// Email validation
export const emailSchema = z.string().email('Invalid email address');

// Plan validation
export const planNameSchema = z.enum(['FREE', 'PRO', 'ENTERPRISE'] as const);

// Checkout session validation
export const createCheckoutSessionSchema = z.object({
  customerId: customerIdSchema,
  priceId: priceIdSchema,
  successUrl: z.string().url('Invalid success URL'),
  cancelUrl: z.string().url('Invalid cancel URL'),
  metadata: z.record(z.string()).optional(),
  trialPeriodDays: z.number().min(0).max(365).optional(),
  allowPromotionCodes: z.boolean().optional(),
});
```

### Business Logic Validation

```typescript
// Plan upgrade validation
export function validatePlanUpgrade(
  currentPlan: string,
  newPlan: string
): {
  isValid: boolean;
  error?: string;
} {
  const planHierarchy = ['FREE', 'PRO', 'ENTERPRISE'];
  const currentIndex = planHierarchy.indexOf(currentPlan);
  const newIndex = planHierarchy.indexOf(newPlan);

  if (currentIndex === -1 || newIndex === -1) {
    return { isValid: false, error: 'Invalid plan name' };
  }

  if (currentIndex === newIndex) {
    return { isValid: false, error: 'Cannot switch to the same plan' };
  }

  return { isValid: true };
}
```

### Rate Limiting Validation

```typescript
export function validateRateLimit(
  userId: string,
  action: string,
  attempts: Map<string, number>,
  maxAttempts: number = 5,
  windowMs: number = 15 * 60 * 1000 // 15 minutes
): { isValid: boolean; error?: string; retryAfter?: number };
```

## 🎯 Error Handling System

### Error Message Types

```typescript
export const ERROR_MESSAGES = {
  VALIDATION_FAILED: 'Validation failed. Please check your input.',
  INVALID_PLAN: 'Invalid plan selected.',
  INVALID_PAYMENT_METHOD: 'Invalid payment method.',
  SUBSCRIPTION_NOT_FOUND: 'Subscription not found.',
  CUSTOMER_NOT_FOUND: 'Customer not found.',
  PAYMENT_FAILED: 'Payment failed. Please try again.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  RATE_LIMITED: 'Too many requests. Please try again later.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  SERVER_ERROR: 'Server error. Please try again later.',
} as const;
```

### Detailed Error Messages

```typescript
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
  PAYMENT_RETRY_FAILED: {
    title: 'Payment Retry Failed',
    description:
      "We couldn't process your payment. Please update your payment method.",
  },
} as const;
```

## 🍞 Toast Notification System

### Success Messages

```typescript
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
} as const;
```

### Toast Utility Functions

```typescript
// Show success toast
export function showSuccessToast(
  messageKey: keyof typeof SUCCESS_MESSAGES,
  customDescription?: string
);

// Show error toast
export function showErrorToast(
  messageKey: keyof typeof ERROR_MESSAGES_DETAILED,
  customDescription?: string
);

// Show loading toast
export function showLoadingToast(title: string, description?: string);

// Handle async operations with toast
export async function handleAsyncOperation<T>(
  operation: () => Promise<T>,
  loadingMessage: string,
  successMessage: keyof typeof SUCCESS_MESSAGES,
  errorMessage: keyof typeof ERROR_MESSAGES_DETAILED
): Promise<T>;
```

## 🌐 Network Error Handling

### Network Error Detection

```typescript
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
```

### Payment Error Handling

```typescript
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
```

## 🔒 Security & Sanitization

### Input Sanitization

```typescript
// Sanitize email
export function sanitizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

// Sanitize name
export function sanitizeName(name: string): string {
  return name.trim().replace(/[<>]/g, '');
}

// Sanitize metadata
export function sanitizeMetadata(
  metadata: Record<string, string>
): Record<string, string> {
  const sanitized: Record<string, string> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (key.length <= 50 && value.length <= 500) {
      sanitized[key] = value.replace(/[<>]/g, '');
    }
  }
  return sanitized;
}
```

## 🎨 Enhanced UI Components

### Enhanced Stripe Button

```typescript
import { EnhancedStripeButton } from '@/components/stripe';

<EnhancedStripeButton
  plan="PRO"
  variant="gradient"
  size="lg"
  onSuccess={(data) => console.log('Success:', data)}
  onError={(error) => console.error('Error:', error)}
  validateBeforeSubmit={true}
  showLoadingState={true}
>
  Upgrade to Pro - $29/month
</EnhancedStripeButton>
```

### Enhanced Plan Switcher

```typescript
import { EnhancedPlanSwitcher } from '@/components/stripe';

<EnhancedPlanSwitcher
  currentPlan="PRO"
  onPlanSwitch={(newPlan) => console.log('Switched to:', newPlan)}
  showValidationErrors={true}
  enablePreview={true}
/>
```

## 🔧 Enhanced Hooks

### Enhanced Stripe Hook

```typescript
import { useEnhancedStripe } from '@/hooks/useEnhancedStripe';

function MyComponent() {
  const {
    handleUpgrade,
    handleManageBilling,
    handleRetryPayment,
    handleSwitchPlan,
    isLoading,
    error,
    clearError,
    isAuthenticated,
    user,
  } = useEnhancedStripe({
    onSuccess: (data) => console.log('Success:', data),
    onError: (error) => console.error('Error:', error),
    validateBeforeSubmit: true,
    showLoadingState: true,
  });

  return (
    <div>
      <button onClick={() => handleUpgrade('PRO')} disabled={isLoading}>
        {isLoading ? 'Processing...' : 'Upgrade to Pro'}
      </button>
      {error && <div className="error">{error}</div>}
    </div>
  );
}
```

## 🗄️ Database-Driven Features

### Database Operations

```typescript
import {
  getUserSubscription,
  createUserSubscription,
  updateUserSubscription,
  createAuditLog,
  createNotification,
  canUserAccessFeature,
  getUserUsage,
} from '@/lib/stripe/database';

// Get user subscription with validation
const user = await getUserSubscription(userId);
if (!user?.subscription) {
  throw new Error('No subscription found');
}

// Create audit log for tracking
await createAuditLog({
  userId,
  action: 'SUBSCRIPTION_CREATED',
  resource: 'Subscription',
  details: JSON.stringify({ plan, priceId }),
});

// Check feature access
const canAccess = await canUserAccessFeature(userId, 'advanced_analytics');
```

## 📱 API Route Validation

### Enhanced API Routes

```typescript
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.UNAUTHORIZED,
          code: 'UNAUTHORIZED',
        },
        { status: 401 }
      );
    }

    const body = await req.json();

    // Validate request body
    const validation = validateCheckoutSession(body);
    if (!validation.isValid) {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.VALIDATION_FAILED,
          details: validation.errors,
          code: 'VALIDATION_ERROR',
        },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitizedEmail = sanitizeEmail(session.user.email);
    const sanitizedMetadata = sanitizeMetadata(body.metadata || {});

    // Process request...
  } catch (error) {
    console.error('Error in API route:', error);

    if (error.code === 'NETWORK_ERROR') {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.NETWORK_ERROR,
          code: 'NETWORK_ERROR',
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        error: ERROR_MESSAGES.SERVER_ERROR,
        code: 'INTERNAL_ERROR',
      },
      { status: 500 }
    );
  }
}
```

## 🧪 Testing Validation

### Validation Testing

```typescript
import {
  validatePlanName,
  validateEmail,
  validateCheckoutSession,
} from '@/lib/stripe/validation';

describe('Validation', () => {
  test('should validate plan names', () => {
    expect(validatePlanName('PRO')).toBe(true);
    expect(validatePlanName('INVALID')).toBe(false);
  });

  test('should validate emails', () => {
    expect(validateEmail('test@example.com')).toBe(true);
    expect(validateEmail('invalid-email')).toBe(false);
  });

  test('should validate checkout session data', () => {
    const validData = {
      customerId: 'cus_123',
      priceId: 'price_123',
      successUrl: 'https://example.com/success',
      cancelUrl: 'https://example.com/cancel',
    };

    const result = validateCheckoutSession(validData);
    expect(result.isValid).toBe(true);
  });
});
```

## 🚀 Best Practices

### 1. Always Validate Input

```typescript
// ✅ Good
const validation = validateCheckoutSession(data);
if (!validation.isValid) {
  return NextResponse.json(
    {
      error: ERROR_MESSAGES.VALIDATION_FAILED,
      details: validation.errors,
    },
    { status: 400 }
  );
}

// ❌ Bad
if (!data.priceId) {
  return NextResponse.json({ error: 'Missing priceId' }, { status: 400 });
}
```

### 2. Use Consistent Error Messages

```typescript
// ✅ Good
showErrorToast('SUBSCRIPTION_CREATION_FAILED', 'Custom message');

// ❌ Bad
toast.error('Something went wrong');
```

### 3. Handle All Error Types

```typescript
// ✅ Good
try {
  await operation();
} catch (error) {
  if (error.type === 'card_error') {
    handlePaymentError(error);
  } else if (error.code === 'NETWORK_ERROR') {
    handleNetworkError(error);
  } else {
    showErrorToast('SERVER_ERROR');
  }
}
```

### 4. Sanitize All Inputs

```typescript
// ✅ Good
const sanitizedEmail = sanitizeEmail(userEmail);
const sanitizedMetadata = sanitizeMetadata(metadata);

// ❌ Bad
const customer = await createCustomer(userEmail, metadata);
```

## 📚 Resources

- [Zod Documentation](https://zod.dev/)
- [Stripe Error Handling](https://stripe.com/docs/error-handling)
- [Next.js Error Handling](https://nextjs.org/docs/advanced-features/error-handling)
- [Sonner Toast Documentation](https://sonner.emilkowal.ski/)

---

**Note**: This validation system ensures robust error handling and provides a consistent user experience across all payment operations.
