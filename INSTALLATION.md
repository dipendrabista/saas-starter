# 🚀 Installation & Usage Guide

This guide will help you install and use the modular SaaS components in your own projects.

## 📦 Available Modules

### 🔐 **Authentication System** (`@your-org/auth-system`)

- JWT-based authentication with access and refresh tokens
- Role-based access control (RBAC) with dynamic role assignment
- Permission-based access control with fine-grained permissions
- Multi-tenant support with project and organization isolation
- OAuth integration (Google, GitHub, etc.)
- Password reset functionality with secure token generation

### 🔍 **Audit System** (`@your-org/audit-system`)

- Comprehensive audit logging with 60+ predefined events
- Retraced integration for professional audit trails
- Severity levels (Low, Medium, High, Critical)
- Multi-tenant audit isolation
- React dashboard components
- Real-time audit monitoring

### 💳 **Stripe Integration** (`@your-org/stripe-system`)

- Complete payment processing with Stripe
- Subscription management with plan switching
- Billing portal integration
- Webhook handling for payment events
- React components for payment UI
- Multi-currency support

### 📧 **Email Verification** (`@your-org/email-verification`)

- Email verification system with secure tokens
- Multiple email providers (SMTP, Resend, etc.)
- React components for verification UI
- Customizable email templates
- Rate limiting and security features

### 🔑 **Google OAuth** (`@your-org/google-oauth`)

- Google OAuth 2.0 integration
- Subdomain support for multi-tenant apps
- React components for OAuth buttons
- Automatic token refresh
- User profile management

### 🎨 **UI Components** (`@your-org/ui-components`)

- Modern, accessible components built with Radix UI
- Tailwind CSS integration with custom design tokens
- Dark/light mode support
- Responsive design with mobile-first approach
- TypeScript support with full type safety

## 🚀 Quick Installation

### Option 1: Install All Modules

```bash
# Install all modules at once
npm install @your-org/auth-system @your-org/audit-system @your-org/stripe-system @your-org/email-verification @your-org/google-oauth @your-org/ui-components
```

### Option 2: Install Individual Modules

```bash
# Install only what you need
npm install @your-org/auth-system
npm install @your-org/audit-system
npm install @your-org/stripe-system
npm install @your-org/email-verification
npm install @your-org/google-oauth
npm install @your-org/ui-components
```

### Option 3: Install from Local Development

```bash
# If you want to use the modules from this repository
npm install file:./lib/audit
npm install file:./lib/auth
npm install file:./lib/stripe
npm install file:./components
```

## ⚙️ Environment Setup

Create a `.env.local` file in your project root:

```env
# Database
DATABASE_URL="file:./dev.db"
# or for production: DATABASE_URL="postgresql://user:password@localhost:5432/your_db"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Audit System (Retraced)
RETRACED_API_TOKEN="your_retraced_api_token"
RETRACED_PROJECT_ID="your_retraced_project_id"
RETRACED_ENDPOINT="https://api.retraced.io"

# Stripe
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Email (Choose one)
# SMTP
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# Resend
RESEND_API_KEY="re_..."

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# App Configuration
APP_DOMAIN="yourapp.com"
APP_DOMAIN_DEV="localhost:3000"
```

## 🏗️ Basic Setup

### 1. Database Setup (Prisma)

```bash
# Install Prisma
npm install prisma @prisma/client

# Initialize Prisma
npx prisma init

# Copy the schema from this project
cp lib/prisma/schema.prisma prisma/schema.prisma

# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push
```

### 2. Next.js Configuration

Update your `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['lh3.googleusercontent.com'],
  },
};

module.exports = nextConfig;
```

### 3. Tailwind CSS Setup

Install and configure Tailwind CSS:

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Update `tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './node_modules/@your-org/ui-components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      // Add custom theme extensions
    },
  },
  plugins: [],
};
```

## 📝 Usage Examples

### Authentication System

```typescript
// app/providers.tsx
import { AuthProvider } from '@your-org/auth-system';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}

// app/layout.tsx
import { Providers } from './providers';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}

// components/ProtectedComponent.tsx
import { useAuth } from '@your-org/auth-system';

export function ProtectedComponent() {
  const { user, hasPermission, isLoading } = useAuth();

  if (isLoading) return <div>Loading...</div>;
  if (!user) return <div>Please log in</div>;
  if (!hasPermission('read:users')) return <div>Access denied</div>;

  return <div>Welcome, {user.name}!</div>;
}
```

### Audit System

```typescript
// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { audit, createAuditContextFromHeaders } from '@your-org/audit-system';
import { AUDIT_EVENTS } from '@your-org/audit-system/types';

export async function POST(request: NextRequest) {
  const auditContext = createAuditContextFromHeaders(request);

  try {
    // Your user creation logic here
    const user = await createUser(/* ... */);

    // Log the user creation
    await audit.logUser(
      auditContext,
      AUDIT_EVENTS.USER.CREATED,
      user.id,
      user.name,
      { email: user.email }
    );

    return NextResponse.json({ success: true, user });
  } catch (error) {
    // Log the error
    await audit.log(
      auditContext,
      {
        action: AUDIT_EVENTS.USER.CREATE_FAILED,
        resource: 'User',
        severity: 'high',
        category: 'data_modification',
      },
      { error: error.message }
    );

    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}

// app/admin/audit/page.tsx
import { AuditDashboard } from '@your-org/audit-system/components';

export default function AuditPage() {
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6">Audit Logs</h1>
      <AuditDashboard />
    </div>
  );
}
```

### Stripe Integration

```typescript
// app/providers.tsx
import { StripeProvider } from '@your-org/stripe-system';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StripeProvider>
      {children}
    </StripeProvider>
  );
}

// components/PricingPage.tsx
import { useStripe } from '@your-org/stripe-system';
import { Button } from '@your-org/ui-components';

export function PricingPage() {
  const { createCheckoutSession, switchPlan } = useStripe();

  const handleUpgrade = async (planId: string) => {
    try {
      const session = await createCheckoutSession(planId);
      // Redirect to Stripe Checkout
      window.location.href = session.url;
    } catch (error) {
      console.error('Failed to create checkout session:', error);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="border rounded-lg p-6">
        <h3 className="text-xl font-bold">Free Plan</h3>
        <p className="text-2xl font-bold">$0/month</p>
        <Button variant="outline">Current Plan</Button>
      </div>

      <div className="border rounded-lg p-6">
        <h3 className="text-xl font-bold">Pro Plan</h3>
        <p className="text-2xl font-bold">$29/month</p>
        <Button onClick={() => handleUpgrade('pro-plan')}>
          Upgrade to Pro
        </Button>
      </div>

      <div className="border rounded-lg p-6">
        <h3 className="text-xl font-bold">Enterprise Plan</h3>
        <p className="text-2xl font-bold">$99/month</p>
        <Button onClick={() => handleUpgrade('enterprise-plan')}>
          Upgrade to Enterprise
        </Button>
      </div>
    </div>
  );
}
```

### UI Components

```typescript
// components/UserProfile.tsx
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Label,
  Avatar,
  Badge
} from '@your-org/ui-components';

export function UserProfile({ user }: { user: any }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Avatar src={user.avatar} alt={user.name} />
          <div>
            <h2>{user.name}</h2>
            <Badge variant={user.isActive ? 'success' : 'secondary'}>
              {user.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={user.email}
              disabled
            />
          </div>
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={user.name}
              onChange={(e) => setUser({...user, name: e.target.value})}
            />
          </div>
          <Button>Save Changes</Button>
        </div>
      </CardContent>
    </Card>
  );
}
```

## 🔧 Advanced Configuration

### Custom Theme Configuration

```typescript
// lib/theme.ts
export const customTheme = {
  colors: {
    primary: {
      50: '#eff6ff',
      500: '#3b82f6',
      900: '#1e3a8a',
    },
    // Add your custom colors
  },
  // Add other theme customizations
};
```

### Custom Audit Events

```typescript
// lib/audit-events.ts
import { AUDIT_EVENTS } from '@your-org/audit-system/types';

export const CUSTOM_AUDIT_EVENTS = {
  ...AUDIT_EVENTS,
  CUSTOM: {
    FEATURE_USED: 'custom.feature_used',
    INTEGRATION_CONNECTED: 'custom.integration_connected',
    // Add your custom events
  },
};
```

## 🚀 Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically

### Docker Deployment

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

## 🧪 Testing

```bash
# Run tests for all modules
npm test

# Run tests for specific module
npm test -- --testPathPattern=audit

# Run tests with coverage
npm run test:coverage
```

## 📚 Additional Resources

- [Authentication Module Docs](./lib/auth/README.md)
- [Audit System Docs](./lib/audit/README.md)
- [Stripe Integration Docs](./lib/stripe/README.md)
- [UI Components Docs](./components/README.md)
- [Email Verification Docs](./lib/email-verification/README.md)
- [Google OAuth Docs](./lib/google-oauth/README.md)

## 🆘 Troubleshooting

### Common Issues

1. **Module not found**: Make sure you've installed the module and imported it correctly
2. **Environment variables**: Check that all required environment variables are set
3. **Database connection**: Ensure your database is running and accessible
4. **Stripe webhooks**: Make sure webhook endpoints are properly configured

### Getting Help

- 📧 Email: support@your-org.com
- 📖 Documentation: [Full docs](./docs/)
- 🐛 Issues: [GitHub Issues](https://github.com/your-org/saas-modules/issues)

---

**Ready to build your next SaaS? Start with these modules! 🚀**
