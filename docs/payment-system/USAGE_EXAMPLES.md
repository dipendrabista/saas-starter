# 💳 Payment System Usage Examples

यो file मा practical examples छन् कसरी Stripe payment system use गर्ने।

## 🚀 Basic Usage

### 1. Simple Payment Button

```tsx
// components/PricingButton.tsx
import { StripeButton } from '@/components/stripe';

export function PricingButton() {
  return (
    <StripeButton
      plan="PRO"
      variant="gradient"
      size="lg"
      onSuccess={() => {
        alert('Payment successful! Welcome to Pro!');
        // Redirect to dashboard
        window.location.href = '/dashboard';
      }}
      onError={(error) => {
        console.error('Payment failed:', error);
        alert('Payment failed. Please try again.');
      }}
    >
      Upgrade to Pro - $29/month
    </StripeButton>
  );
}
```

### 2. Plan Selection Page

```tsx
// app/pricing/page.tsx
import { PlanCard } from '@/components/stripe';

const plans = [
  {
    name: 'Free',
    description: 'Perfect for getting started',
    price: 0,
    period: 'forever',
    features: [
      'Up to 5 projects',
      'Basic support',
      '1GB storage',
      'Standard templates',
    ],
    limitations: ['No custom domains', 'No API access'],
  },
  {
    name: 'Pro',
    description: 'For growing businesses',
    price: 29,
    period: 'month',
    features: [
      'Unlimited projects',
      'Priority support',
      '50GB storage',
      'Premium templates',
      'Advanced analytics',
      'Team collaboration',
    ],
    popular: true,
  },
  {
    name: 'Enterprise',
    description: 'For large organizations',
    price: 99,
    period: 'month',
    features: [
      'Everything in Pro',
      'Unlimited storage',
      'Custom integrations',
      'Dedicated support',
      'Advanced security',
      'Custom branding',
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="container mx-auto py-12">
      <h1 className="text-4xl font-bold text-center mb-8">Choose Your Plan</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <PlanCard
            key={plan.name}
            plan={plan}
            onPlanSelect={(planName) => {
              console.log('User selected:', planName);
              // You can add analytics tracking here
            }}
          />
        ))}
      </div>
    </div>
  );
}
```

### 3. Dashboard with Subscription Info

```tsx
// app/dashboard/page.tsx
import { useSubscription } from '@/hooks/useSubscription';
import { useStripe } from '@/hooks/useStripe';

export default function Dashboard() {
  const {
    subscription,
    isLoading,
    cancelSubscription,
    reactivateSubscription,
  } = useSubscription();
  const { handleUpgrade, isLoading: isUpgrading } = useStripe();

  if (isLoading) {
    return <div>Loading subscription details...</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {/* Current Plan Info */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Current Plan</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold">{subscription?.plan || 'Free'}</p>
            <p className="text-gray-600">
              Status: {subscription?.status || 'Active'}
            </p>
            {subscription?.cancelAtPeriodEnd && (
              <p className="text-red-600">
                Will cancel on:{' '}
                {new Date(
                  subscription.stripeCurrentPeriodEnd
                ).toLocaleDateString()}
              </p>
            )}
          </div>

          <div className="space-x-4">
            {subscription?.plan === 'FREE' && (
              <button
                onClick={() => handleUpgrade('PRO')}
                disabled={isUpgrading}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                {isUpgrading ? 'Processing...' : 'Upgrade to Pro'}
              </button>
            )}

            {subscription?.cancelAtPeriodEnd ? (
              <button
                onClick={reactivateSubscription}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Reactivate
              </button>
            ) : (
              <button
                onClick={cancelSubscription}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Features based on plan */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Your Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {getPlanFeatures(subscription?.plan || 'FREE').map((feature) => (
            <div key={feature} className="flex items-center space-x-2">
              <span className="text-green-500">✓</span>
              <span>{feature}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function getPlanFeatures(plan: string): string[] {
  const features: Record<string, string[]> = {
    FREE: [
      'Up to 5 projects',
      'Basic support',
      '1GB storage',
      'Standard templates',
    ],
    PRO: [
      'Unlimited projects',
      'Priority support',
      '50GB storage',
      'Premium templates',
      'Advanced analytics',
      'Team collaboration',
    ],
    ENTERPRISE: [
      'Everything in Pro',
      'Unlimited storage',
      'Custom integrations',
      'Dedicated support',
      'Advanced security',
      'Custom branding',
    ],
  };
  return features[plan] || features.FREE;
}
```

### 4. Subscription Management Page

```tsx
// app/subscription/page.tsx
import { useSubscription } from '@/hooks/useSubscription';
import { useStripe } from '@/hooks/useStripe';

export default function SubscriptionPage() {
  const { subscription, isLoading } = useSubscription();
  const { handleManageBilling, isLoading: isManaging } = useStripe();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Subscription Management</h1>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Billing Information</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Current Plan
            </label>
            <p className="text-lg font-semibold">
              {subscription?.plan || 'Free'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Status
            </label>
            <p className="text-lg">{subscription?.status || 'Active'}</p>
          </div>

          {subscription?.stripeCurrentPeriodEnd && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                {subscription.cancelAtPeriodEnd
                  ? 'Ends on'
                  : 'Next billing date'}
              </label>
              <p className="text-lg">
                {new Date(
                  subscription.stripeCurrentPeriodEnd
                ).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>

        <div className="mt-6">
          <button
            onClick={() => handleManageBilling()}
            disabled={isManaging}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            {isManaging ? 'Opening...' : 'Manage Billing'}
          </button>
        </div>
      </div>
    </div>
  );
}
```

### 5. Custom Hook Usage

```tsx
// hooks/usePaymentFlow.ts
import { useStripe } from '@/hooks/useStripe';
import { useSubscription } from '@/hooks/useSubscription';
import { useState } from 'react';

export function usePaymentFlow() {
  const { handleUpgrade, handleManageBilling } = useStripe();
  const { subscription } = useSubscription();
  const [isProcessing, setIsProcessing] = useState(false);

  const upgradeToPro = async () => {
    setIsProcessing(true);
    try {
      await handleUpgrade('PRO');
      // Success handling
    } catch (error) {
      console.error('Upgrade failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const upgradeToEnterprise = async () => {
    setIsProcessing(true);
    try {
      await handleUpgrade('ENTERPRISE');
      // Success handling
    } catch (error) {
      console.error('Upgrade failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const openBillingPortal = async () => {
    setIsProcessing(true);
    try {
      await handleManageBilling();
    } catch (error) {
      console.error('Failed to open billing portal:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    upgradeToPro,
    upgradeToEnterprise,
    openBillingPortal,
    isProcessing,
    currentPlan: subscription?.plan || 'FREE',
    canUpgrade: subscription?.plan === 'FREE' || subscription?.plan === 'PRO',
  };
}
```

### 6. Usage in Component

```tsx
// components/UpgradePrompt.tsx
import { usePaymentFlow } from '@/hooks/usePaymentFlow';

export function UpgradePrompt() {
  const {
    upgradeToPro,
    upgradeToEnterprise,
    isProcessing,
    currentPlan,
    canUpgrade,
  } = usePaymentFlow();

  if (!canUpgrade) {
    return null;
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-blue-900 mb-2">
        Upgrade Your Plan
      </h3>
      <p className="text-blue-700 mb-4">
        Unlock more features with a paid plan
      </p>

      <div className="space-x-4">
        <button
          onClick={upgradeToPro}
          disabled={isProcessing}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {isProcessing ? 'Processing...' : 'Upgrade to Pro - $29/month'}
        </button>

        <button
          onClick={upgradeToEnterprise}
          disabled={isProcessing}
          className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
        >
          {isProcessing ? 'Processing...' : 'Upgrade to Enterprise - $99/month'}
        </button>
      </div>
    </div>
  );
}
```

## 🎯 Advanced Usage

### 1. Custom Payment Flow

```tsx
// components/CustomPaymentFlow.tsx
import { useState } from 'react';
import { useStripe } from '@/hooks/useStripe';

export function CustomPaymentFlow() {
  const { handleUpgrade } = useStripe();
  const [selectedPlan, setSelectedPlan] = useState('');

  const handlePayment = async () => {
    if (!selectedPlan) {
      alert('Please select a plan');
      return;
    }

    try {
      await handleUpgrade(selectedPlan);
    } catch (error) {
      console.error('Payment failed:', error);
    }
  };

  return (
    <div>
      <h2>Select Your Plan</h2>

      <div className="space-y-4">
        <label className="flex items-center space-x-2">
          <input
            type="radio"
            value="PRO"
            checked={selectedPlan === 'PRO'}
            onChange={(e) => setSelectedPlan(e.target.value)}
          />
          <span>Pro - $29/month</span>
        </label>

        <label className="flex items-center space-x-2">
          <input
            type="radio"
            value="ENTERPRISE"
            checked={selectedPlan === 'ENTERPRISE'}
            onChange={(e) => setSelectedPlan(e.target.value)}
          />
          <span>Enterprise - $99/month</span>
        </label>
      </div>

      <button
        onClick={handlePayment}
        disabled={!selectedPlan}
        className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
      >
        Continue to Payment
      </button>
    </div>
  );
}
```

### 2. Payment Status Tracking

```tsx
// components/PaymentStatus.tsx
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export function PaymentStatus() {
  const router = useRouter();
  const [status, setStatus] = useState('');

  useEffect(() => {
    const { success, canceled } = router.query;

    if (success) {
      setStatus('success');
      // Show success message
    } else if (canceled) {
      setStatus('canceled');
      // Show cancellation message
    }
  }, [router.query]);

  if (status === 'success') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-green-900">
          Payment Successful!
        </h3>
        <p className="text-green-700">
          Welcome to your new plan. You can now access all premium features.
        </p>
      </div>
    );
  }

  if (status === 'canceled') {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-yellow-900">
          Payment Canceled
        </h3>
        <p className="text-yellow-700">
          Your payment was canceled. You can try again anytime.
        </p>
      </div>
    );
  }

  return null;
}
```

## 🔧 Configuration Examples

### 1. Custom Plan Configuration

```typescript
// lib/stripe/custom-config.ts
export const CUSTOM_PLANS = {
  STARTER: {
    name: 'Starter',
    price: 19,
    interval: 'month',
    features: [
      'Up to 10 projects',
      'Email support',
      '5GB storage',
      'Basic analytics',
    ],
    limits: {
      projects: 10,
      storage: 5,
      users: 2,
    },
  },
  BUSINESS: {
    name: 'Business',
    price: 49,
    interval: 'month',
    features: [
      'Unlimited projects',
      'Priority support',
      '100GB storage',
      'Advanced analytics',
      'Team collaboration',
      'Custom integrations',
    ],
    limits: {
      projects: -1,
      storage: 100,
      users: 10,
    },
  },
};
```

### 2. Custom Webhook Handler

```typescript
// lib/stripe/custom-webhooks.ts
import { handleWebhookEvent } from '@/lib/stripe';

export async function customWebhookHandler(event: any) {
  // Add custom logic before handling
  console.log('Custom webhook received:', event.type);

  // Call the main handler
  await handleWebhookEvent(event);

  // Add custom logic after handling
  if (event.type === 'checkout.session.completed') {
    // Send welcome email
    // Update user preferences
    // Log analytics event
  }
}
```

## 🎉 Conclusion

यी examples देखाउँछन् कसरी Stripe payment system को different ways मा use गर्ने। तपाईं आफ्नो project को needs अनुसार customize गर्न सक्नुहुन्छ।

## 🆕 Priority 1 Features Examples

### 1. Plan Switcher with Annual Discounts

```tsx
// components/PlanSwitcher.tsx
import { PlanSwitcher } from '@/components/stripe';

export function SubscriptionManagement() {
  return (
    <PlanSwitcher
      currentPlan="PRO"
      onPlanSwitch={(newPlan) => {
        console.log('Switched to:', newPlan);
        // Refresh subscription data
        window.location.reload();
      }}
    />
  );
}
```

### 2. Payment Method Management

```tsx
// components/PaymentMethodManager.tsx
import { PaymentMethodManager } from '@/components/stripe';

export function BillingSettings() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Payment Methods</h2>
      <PaymentMethodManager />
    </div>
  );
}
```

### 3. Multiple Payment Methods in Checkout

```tsx
// The checkout session now supports multiple payment methods automatically
// No code changes needed - just update your Stripe dashboard settings
```

### 4. Failed Payment Retry

```tsx
// components/PaymentRetry.tsx
import { Button } from '@/components/common/Button';
import { toast } from 'sonner';

export function PaymentRetryButton({ invoiceId }: { invoiceId: string }) {
  const handleRetry = async () => {
    try {
      const response = await fetch('/api/subscriptions/retry-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId }),
      });

      if (response.ok) {
        toast.success('Payment retried successfully!');
      } else {
        toast.error('Failed to retry payment');
      }
    } catch (error) {
      toast.error('Error retrying payment');
    }
  };

  return (
    <Button onClick={handleRetry} variant="outline">
      Retry Payment
    </Button>
  );
}
```

### 5. Annual vs Monthly Pricing

```tsx
// components/PricingToggle.tsx
import { useState } from 'react';
import { PLAN_CONFIG, calculateAnnualDiscount } from '@/lib/stripe';

export function PricingToggle() {
  const [interval, setInterval] = useState<'month' | 'year'>('month');

  return (
    <div className="space-y-4">
      {/* Toggle */}
      <div className="flex items-center justify-center space-x-4">
        <button
          className={
            interval === 'month'
              ? 'text-primary font-medium'
              : 'text-muted-foreground'
          }
          onClick={() => setInterval('month')}
        >
          Monthly
        </button>
        <button
          className={
            interval === 'year'
              ? 'text-primary font-medium'
              : 'text-muted-foreground'
          }
          onClick={() => setInterval('year')}
        >
          Yearly
          <span className="ml-1 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
            Save 20%
          </span>
        </button>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(PLAN_CONFIG).map(([key, plan]) => {
          const price = interval === 'year' ? plan.annualPrice : plan.price;
          const savings =
            interval === 'year'
              ? calculateAnnualDiscount(plan.price) - plan.annualPrice
              : 0;

          return (
            <div key={key} className="border rounded-lg p-6">
              <h3 className="text-xl font-bold">{plan.name}</h3>
              <div className="mt-4">
                <span className="text-3xl font-bold">${price}</span>
                <span className="text-muted-foreground">
                  /{interval === 'year' ? 'year' : 'month'}
                </span>
                {savings > 0 && (
                  <div className="text-sm text-green-600">
                    Save ${savings}/year
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

**Happy coding! 🚀**
