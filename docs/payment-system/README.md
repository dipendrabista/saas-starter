# 💳 Payment System Documentation

Complete documentation for the Stripe payment integration system.

## 📚 Documentation Structure

### 🚀 [Setup Guide](./SETUP_GUIDE.md)

Step-by-step guide for setting up Stripe payments in your project.

**Covers:**

- Stripe account setup
- Environment configuration
- Database schema
- Webhook configuration
- Testing setup

### 💻 [Usage Examples](./USAGE_EXAMPLES.md)

Practical code examples and implementation patterns.

**Includes:**

- Basic payment buttons
- Plan selection pages
- Dashboard integration
- Subscription management

### 🚀 [Future Enhancements](./FUTURE_ENHANCEMENTS.md)

Advanced features and planned improvements.

**Covers:**

- Priority 2 & 3 features
- Implementation roadmap
- Technical considerations
- Advanced integrations
- Custom payment flows

### 🛡️ [Validation & Error Handling](./VALIDATION_GUIDE.md)

Comprehensive validation and error handling system.

**Includes:**

- Input validation schemas
- Error message management
- Toast notification system
- Network error handling
- Payment error recovery

## 🎯 Quick Start

### 1. Install Dependencies

```bash
npm install stripe @stripe/stripe-js sonner
```

### 2. Environment Setup

```env
STRIPE_SECRET_KEY="sk_test_your_stripe_secret_key"
STRIPE_PUBLISHABLE_KEY="pk_test_your_stripe_publishable_key"
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"
```

### 3. Basic Usage

```tsx
import { StripeButton } from '@/components/stripe';

function PricingPage() {
  return <StripeButton plan="PRO">Upgrade to Pro - $29/month</StripeButton>;
}
```

## 🏗️ System Architecture

### Core Components

- **Stripe Client** - Payment processing
- **Database Models** - Subscription tracking
- **API Routes** - Payment endpoints
- **React Hooks** - State management
- **UI Components** - User interface

### File Structure

```
lib/stripe/                    # Core Stripe module
├── config.ts                  # Configuration
├── client.ts                  # Stripe client
├── types.ts                   # TypeScript types
├── utils.ts                   # Utility functions
├── webhooks.ts                # Webhook handlers
└── index.ts                   # Main exports

hooks/                         # React hooks
├── useStripe.ts              # Payment operations
└── useSubscription.ts        # Subscription management

components/stripe/             # UI components
├── StripeButton.tsx          # Payment button
├── PlanCard.tsx              # Plan display
└── index.ts                  # Component exports
```

## 🔧 Configuration

### Plan Configuration

```typescript
export const PLAN_CONFIG = {
  FREE: {
    name: 'Free',
    price: 0,
    features: ['Up to 5 projects', 'Basic support'],
  },
  PRO: {
    name: 'Pro',
    price: 29,
    features: ['Unlimited projects', 'Priority support'],
  },
  ENTERPRISE: {
    name: 'Enterprise',
    price: 99,
    features: ['Everything in Pro', 'Custom integrations'],
  },
};
```

### Stripe Price IDs

```typescript
export const STRIPE_CONFIG = {
  PRICES: {
    PRO_MONTHLY: 'price_test_pro_monthly',
    PRO_YEARLY: 'price_test_pro_yearly',
    ENTERPRISE_MONTHLY: 'price_test_enterprise_monthly',
  },
};
```

## 💻 Usage Patterns

### 1. Simple Payment Button

```tsx
<StripeButton plan="PRO" onSuccess={() => console.log('Payment successful!')}>
  Upgrade to Pro
</StripeButton>
```

### 2. Plan Selection

```tsx
<PlanCard plan={planData} onPlanSelect={(plan) => handlePlanSelection(plan)} />
```

### 3. Subscription Management

```tsx
const { subscription, cancelSubscription } = useSubscription();

return (
  <div>
    <p>Current Plan: {subscription?.plan}</p>
    <button onClick={cancelSubscription}>Cancel Subscription</button>
  </div>
);
```

## 🧪 Testing

### Test Cards

```bash
# Success
4242 4242 4242 4242

# Decline
4000 0000 0000 0002

# Requires Authentication
4000 0025 0000 3155
```

### Webhook Testing

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## 🔒 Security Features

- ✅ **Authentication Required** - All payments require user login
- ✅ **Webhook Verification** - Stripe signature validation
- ✅ **Input Validation** - All inputs validated
- ✅ **Error Handling** - Secure error messages
- ✅ **Rate Limiting** - API protection

## 📊 Database Schema

### Subscription Model

```prisma
model Subscription {
  id                String   @id @default(cuid())
  userId            String   @unique
  planId            String?
  stripeCustomerId  String?  @unique
  stripeSubscriptionId String? @unique
  stripePriceId     String?
  plan              String   @default("FREE")
  status            String   @default("ACTIVE")
  cancelAtPeriodEnd Boolean  @default(false)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  user User @relation(fields: [userId], references: [id])
  planDetails Plan? @relation(fields: [planId], references: [id])
}
```

## 🚀 API Endpoints

### Payment Endpoints

- `POST /api/subscriptions/create-checkout-session` - Create payment session
- `POST /api/subscriptions/billing-portal` - Open billing portal
- `GET /api/subscriptions` - Get user subscription
- `PATCH /api/subscriptions` - Update subscription

### Webhook Endpoint

- `POST /api/webhooks/stripe` - Handle Stripe events

## 🎨 UI Components

### StripeButton

```tsx
interface StripeButtonProps {
  plan: string;
  children: React.ReactNode;
  variant?: 'default' | 'outline' | 'gradient';
  size?: 'default' | 'sm' | 'lg' | 'xl';
  onSuccess?: (data: any) => void;
  onError?: (error: Error) => void;
}
```

### PlanCard

```tsx
interface PlanCardProps {
  plan: {
    name: string;
    description: string;
    price: number;
    period: string;
    features: string[];
    popular?: boolean;
  };
  currentPlan?: string;
  onPlanSelect?: (plan: string) => void;
}
```

## 🔄 Webhook Events

### Supported Events

- `checkout.session.completed` - Payment successful
- `customer.subscription.created` - New subscription
- `customer.subscription.updated` - Plan changes
- `customer.subscription.deleted` - Cancellation
- `invoice.payment_succeeded` - Payment success
- `invoice.payment_failed` - Payment failure

## 🆘 Troubleshooting

### Common Issues

1. **Webhook not working** - Check webhook secret and endpoint URL
2. **Price ID not found** - Verify price IDs in Stripe dashboard
3. **Customer not found** - Ensure customer creation logic works
4. **Database errors** - Check Prisma schema and migrations

### Debug Tips

1. Check browser console for client-side errors
2. Check server logs for API errors
3. Use Stripe dashboard to verify webhook events
4. Test with Stripe CLI for local development

## 📚 Additional Resources

- [Stripe Documentation](https://stripe.com/docs)
- [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction)
- [Prisma Documentation](https://www.prisma.io/docs)
- [React Hooks Guide](https://reactjs.org/docs/hooks-intro.html)

## 🎉 Getting Started

1. **Read the [Setup Guide](./SETUP_GUIDE.md)** for complete installation
2. **Check [Usage Examples](./USAGE_EXAMPLES.md)** for implementation patterns
3. **Customize** the system for your needs
4. **Test** with Stripe test cards
5. **Deploy** to production

---

**Ready to implement payments?** Start with the [Setup Guide](./SETUP_GUIDE.md) for step-by-step instructions.

**Need examples?** Check out the [Usage Examples](./USAGE_EXAMPLES.md) for practical code samples.

**Happy coding! 🚀**
