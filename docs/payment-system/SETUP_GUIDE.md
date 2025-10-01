# Stripe Payment System Setup Guide

This guide will help you copy and set up the Stripe payment system in your new project.

## 🚀 Quick Start for Local Development

### **Option 1: Stripe CLI (Easiest)**

1. **Install Stripe CLI:**

   ```bash
   # Windows: Download from https://github.com/stripe/stripe-cli/releases
   # Mac: brew install stripe/stripe-cli/stripe
   # Linux: Download from releases page
   ```

2. **Login and start webhook forwarding:**

   ```bash
   stripe login
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

3. **Copy the webhook secret** from terminal output to your `.env.local`

4. **Start your app:**
   ```bash
   npm run dev
   ```

### **Option 2: ngrok**

1. **Install ngrok:**

   ```bash
   npm install -g ngrok
   ```

2. **Start your app and ngrok:**

   ```bash
   # Terminal 1
   npm run dev

   # Terminal 2
   ngrok http 3000
   ```

3. **Use ngrok URL** in Stripe Dashboard webhook setup

---

## 📋 Detailed Setup Instructions

## 📁 Files to Copy

### 1. Core Stripe Module

Copy the entire `lib/stripe/` directory to your new project:

```
lib/stripe/
├── config.ts          # Configuration and constants
├── client.ts          # Stripe client initialization
├── types.ts           # TypeScript types
├── utils.ts           # Utility functions
├── webhooks.ts        # Webhook handlers
└── index.ts           # Main exports
```

### 2. React Hooks

Copy these hook files:

```
hooks/
├── useStripe.ts       # Stripe operations hook
└── useSubscription.ts # Subscription management hook
```

### 3. UI Components

Copy the entire `components/stripe/` directory:

```
components/stripe/
├── StripeButton.tsx   # Reusable Stripe button
├── PlanCard.tsx       # Plan display component
└── index.ts           # Component exports
```

### 4. API Routes

Copy the template files from `templates/api/routes/` to your project:

```
app/api/
├── subscriptions/
│   ├── create-checkout-session/
│   │   └── route.ts
│   ├── billing-portal/
│   │   └── route.ts
│   └── route.ts
└── webhooks/
    └── stripe/
        └── route.ts
```

## 🔧 Setup Instructions

### 1. Install Dependencies

```bash
npm install stripe @stripe/stripe-js sonner
```

### 2. Environment Variables

Add these to your `.env.local` file:

**How to get these values:**

#### **Stripe API Keys:**

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Click "Developers" → "API keys"
3. Copy your **Publishable key** (starts with `pk_test_`)
4. Copy your **Secret key** (starts with `sk_test_`)

#### **Stripe Webhook Secret:**

> **⚠️ Important:** Stripe webhooks require a **publicly accessible URL**. Local development needs special setup.

##### **Option 1: Stripe CLI (Recommended for Development)**

1. **Install Stripe CLI:**

   ```bash
   # Windows: Download from https://github.com/stripe/stripe-cli/releases
   # Mac: brew install stripe/stripe-cli/stripe
   # Linux: Download from releases page
   ```

2. **Login to Stripe:**

   ```bash
   stripe login
   ```

3. **Start webhook forwarding:**

   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

4. **Copy the webhook secret** (starts with `whsec_`) from the terminal output

##### **Option 2: ngrok (Alternative)**

1. **Install ngrok:**

   ```bash
   npm install -g ngrok
   ```

2. **Start your Next.js app:**

   ```bash
   npm run dev
   ```

3. **In another terminal, expose your local server:**

   ```bash
   ngrok http 3000
   ```

4. **Use the ngrok URL** (e.g., `https://abc123.ngrok.io/api/webhooks/stripe`) in Stripe Dashboard

5. **Set up webhook in Stripe Dashboard:**
   - Go to [Stripe Dashboard](https://dashboard.stripe.com)
   - Click "Developers" → "Webhooks"
   - Click "Add endpoint"
   - Enter your ngrok URL: `https://abc123.ngrok.io/api/webhooks/stripe`
   - Select events: `checkout.session.completed`, `customer.subscription.*`, `invoice.payment_*`
   - Click "Add endpoint"
   - Click "Reveal" next to "Signing secret"
   - Copy the secret (starts with `whsec_`)

##### **Option 3: Production Setup**

For production, use your actual domain:

```
https://yourdomain.com/api/webhooks/stripe
```

#### **Stripe Price IDs:**

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Click "Products" → "Add product"
3. Create your plans (Pro, Enterprise)
4. For each plan, create a price
5. Copy the **Price ID** (starts with `price_`)

```env
# Stripe Configuration
STRIPE_SECRET_KEY="sk_test_your_stripe_secret_key"
STRIPE_PUBLISHABLE_KEY="pk_test_your_stripe_publishable_key"
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"

# Stripe Price IDs (replace with your actual price IDs)
STRIPE_PRO_MONTHLY_PRICE_ID="price_test_pro_monthly"
STRIPE_PRO_YEARLY_PRICE_ID="price_test_pro_yearly"
STRIPE_ENTERPRISE_MONTHLY_PRICE_ID="price_test_enterprise_monthly"
STRIPE_ENTERPRISE_YEARLY_PRICE_ID="price_test_enterprise_yearly"

# App Configuration
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Database Schema

Add these models to your Prisma schema:

```prisma
model Plan {
  id                String   @id @default(cuid())
  name              String   @unique
  description       String?
  price             Float
  currency          String   @default("USD")
  interval          String   // month, year
  stripePriceId     String?  @unique
  stripeProductId   String?
  features          String?  // JSON string with plan features
  maxUsers          Int?     // null for unlimited
  maxStorage        Int?     // in GB, null for unlimited
  isActive          Boolean  @default(true)
  isPopular         Boolean  @default(false)
  sortOrder         Int      @default(0)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  subscriptions Subscription[]
}

model Subscription {
  id                String            @id @default(cuid())
  userId            String            @unique
  planId            String?
  stripeCustomerId  String?           @unique
  stripeSubscriptionId String?        @unique
  stripePriceId     String?
  stripeCurrentPeriodEnd DateTime?
  plan              String  @default("FREE")
  status            String @default("ACTIVE")
  trialEndsAt       DateTime?
  cancelAtPeriodEnd Boolean @default(false)
  createdAt         DateTime          @default(now())
  updatedAt         DateTime          @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  planDetails Plan? @relation(fields: [planId], references: [id])
}

// Update your User model to include subscription relation
model User {
  // ... existing fields
  subscription  Subscription?
}
```

### 4. Update Configuration

1. **Update `lib/stripe/config.ts`**:
   - Replace price IDs with your actual Stripe price IDs
   - Update plan configurations as needed
   - Modify redirect URLs

2. **Update `lib/stripe/webhooks.ts`**:
   - Uncomment database imports
   - Update database operations to match your schema
   - Customize webhook handlers as needed

3. **Update API routes**:
   - Uncomment database imports
   - Update database operations
   - Modify authentication logic if needed

### 5. Add Toaster to Layout

Add the Toaster component to your root layout:

```tsx
import { Toaster } from 'sonner';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
```

## 🚀 Usage Examples

### 1. Using Stripe Hooks

```tsx
import { useStripe, useSubscription } from '@/hooks/useStripe';

function PricingPage() {
  const { handleUpgrade, isLoading } = useStripe();
  const { subscription } = useSubscription();

  return (
    <button onClick={() => handleUpgrade('PRO')} disabled={isLoading}>
      {isLoading ? 'Processing...' : 'Upgrade to Pro'}
    </button>
  );
}
```

### 2. Using Stripe Components

```tsx
import { StripeButton, PlanCard } from '@/components/stripe';

function PricingTable() {
  const plans = [
    {
      name: 'Pro',
      description: 'For growing businesses',
      price: 29,
      period: 'month',
      features: ['Unlimited projects', 'Priority support'],
      popular: true,
    },
  ];

  return (
    <div>
      {plans.map((plan) => (
        <PlanCard key={plan.name} plan={plan} />
      ))}
    </div>
  );
}
```

### 3. Using Stripe Utilities

```tsx
import { formatPrice, getPlanFeatures, canAccessFeature } from '@/lib/stripe';

function FeatureList({ userPlan }: { userPlan: string }) {
  const features = getPlanFeatures('PRO');
  const canAccess = canAccessFeature(userPlan, 'PRO', 'analytics');

  return (
    <div>
      <h3>Pro Features: {formatPrice(29)}</h3>
      <ul>
        {features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      {canAccess && <p>You can access analytics!</p>}
    </div>
  );
}
```

## 🧪 Testing

### 1. Stripe Test Cards

Use these test card numbers:

- **Success**: 4242 4242 4242 4242
- **Decline**: 4000 0000 0000 0002
- **Requires Authentication**: 4000 0025 0000 3155

### 2. Webhook Testing

Use Stripe CLI for local webhook testing:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

### 3. Test Scenarios

- Create new subscription
- Upgrade/downgrade plans
- Cancel subscription
- Payment failures
- Webhook processing

## 🔒 Security Considerations

1. **Environment Variables**: Never commit Stripe keys to version control
2. **Webhook Verification**: Always verify webhook signatures
3. **Input Validation**: Validate all user inputs
4. **Error Handling**: Don't expose sensitive information in errors
5. **Rate Limiting**: Implement rate limiting for API routes

## 📚 Additional Resources

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe Testing Guide](https://stripe.com/docs/testing)
- [Webhook Security](https://stripe.com/docs/webhooks/signatures)
- [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction)

## 🆘 Troubleshooting

### **Local Development Issues:**

#### **1. Webhook Not Receiving Events**

```bash
# Check if Stripe CLI is running
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Verify webhook secret in .env.local
STRIPE_WEBHOOK_SECRET=whsec_your_secret_here
```

#### **2. ngrok URL Not Working**

```bash
# Make sure ngrok is running
ngrok http 3000

# Check if your Next.js app is running on port 3000
npm run dev
```

#### **3. Stripe CLI Authentication Issues**

```bash
# Re-authenticate with Stripe
stripe login

# Check your account status
stripe config --list
```

#### **4. Testing Webhooks Locally**

```bash
# Trigger test events
stripe trigger checkout.session.completed
stripe trigger customer.subscription.created

# Check webhook events in terminal
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

### **General Issues:**

1. **Webhook not working**: Check webhook secret and endpoint URL
2. **Price ID not found**: Verify price IDs in Stripe dashboard
3. **Customer not found**: Ensure customer creation logic is working
4. **Database errors**: Check Prisma schema and migrations
5. **Environment variables not loading**: Restart development server

### **Debug Tips:**

1. Check browser console for client-side errors
2. Check server logs for API errors
3. Use Stripe dashboard to verify webhook events
4. Test with Stripe CLI for local development
5. Verify all environment variables are set correctly

---

**Happy coding! 🎉** This modular system should make it easy to integrate Stripe payments into any Next.js project.
