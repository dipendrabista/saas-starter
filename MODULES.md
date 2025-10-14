# 🚀 SaaS Modules - Reusable Components & Services

This repository contains a collection of modular, reusable components and services that can be easily imported and used in other projects.

## 📦 Available Modules

### 🔐 **Authentication System** (`@your-org/auth-system`)

- **JWT-based authentication** with access and refresh tokens
- **Role-based access control (RBAC)** with dynamic role assignment
- **Permission-based access control** with fine-grained permissions
- **Multi-tenant support** with project and organization isolation
- **OAuth integration** (Google, GitHub, etc.)
- **Password reset functionality** with secure token generation

```bash
npm install @your-org/auth-system
```

### 🔍 **Audit System** (`@your-org/audit-system`)

- **Comprehensive audit logging** with 60+ predefined events
- **Retraced integration** for professional audit trails
- **Severity levels** (Low, Medium, High, Critical)
- **Multi-tenant audit isolation**
- **React dashboard components**
- **Real-time audit monitoring**

```bash
npm install @your-org/audit-system
```

### 💳 **Stripe Integration** (`@your-org/stripe-system`)

- **Complete payment processing** with Stripe
- **Subscription management** with plan switching
- **Billing portal integration**
- **Webhook handling** for payment events
- **React components** for payment UI
- **Multi-currency support**

```bash
npm install @your-org/stripe-system
```

### 📧 **Email Verification** (`@your-org/email-verification`)

- **Email verification system** with secure tokens
- **Multiple email providers** (SMTP, Resend, etc.)
- **React components** for verification UI
- **Customizable email templates**
- **Rate limiting** and security features

```bash
npm install @your-org/email-verification
```

### 🔑 **Google OAuth** (`@your-org/google-oauth`)

- **Google OAuth 2.0 integration**
- **Subdomain support** for multi-tenant apps
- **React components** for OAuth buttons
- **Automatic token refresh**
- **User profile management**

```bash
npm install @your-org/google-oauth
```

### 🎨 **UI Components** (`@your-org/ui-components`)

- **Modern, accessible components** built with Radix UI
- **Tailwind CSS integration** with custom design tokens
- **Dark/light mode support**
- **Responsive design** with mobile-first approach
- **TypeScript support** with full type safety

```bash
npm install @your-org/ui-components
```

## 🚀 Quick Start

### Install All Modules

```bash
# Install all modules at once
npm install @your-org/auth-system @your-org/audit-system @your-org/stripe-system @your-org/email-verification @your-org/google-oauth @your-org/ui-components
```

### Basic Usage Examples

#### Authentication

```typescript
import { AuthProvider, useAuth } from '@your-org/auth-system';

function App() {
  return (
    <AuthProvider>
      <YourApp />
    </AuthProvider>
  );
}

function ProtectedComponent() {
  const { user, hasPermission } = useAuth();

  if (!hasPermission('read:users')) {
    return <div>Access denied</div>;
  }

  return <div>Welcome, {user.name}!</div>;
}
```

#### Audit Logging

```typescript
import { audit, createAuditContextFromHeaders } from '@your-org/audit-system';
import { AUDIT_EVENTS } from '@your-org/audit-system/types';

export async function POST(request: NextRequest) {
  const auditContext = createAuditContextFromHeaders(request);

  await audit.logUser(
    auditContext,
    AUDIT_EVENTS.USER.CREATED,
    'user-123',
    'John Doe',
    { email: 'john@example.com' }
  );

  return NextResponse.json({ success: true });
}
```

#### Stripe Payments

```typescript
import { StripeProvider, useStripe } from '@your-org/stripe-system';

function PaymentPage() {
  const { createCheckoutSession, switchPlan } = useStripe();

  const handleUpgrade = async () => {
    const session = await createCheckoutSession('pro-plan');
    // Redirect to Stripe Checkout
  };

  return (
    <button onClick={handleUpgrade}>
      Upgrade to Pro
    </button>
  );
}
```

#### UI Components

```typescript
import { Button, Card, Input, Modal } from '@your-org/ui-components';

function MyComponent() {
  return (
    <Card>
      <Input placeholder="Enter your name" />
      <Button variant="primary">Submit</Button>
    </Card>
  );
}
```

## 🏗️ Development

### Building All Modules

```bash
# Build all modules
npm run build

# Build specific module
cd lib/audit && npm run build
```

### Testing

```bash
# Test all modules
npm run test

# Test specific module
cd lib/auth && npm run test
```

### Publishing

```bash
# Publish all modules
npm run publish:all

# Publish specific module
cd lib/stripe && npm publish
```

## 📁 Project Structure

```
lib/
├── audit/                 # Audit logging system
│   ├── package.json
│   ├── service.ts
│   ├── types.ts
│   └── components/
├── auth/                  # Authentication system
│   ├── package.json
│   ├── service.ts
│   ├── middleware.ts
│   └── components/
├── stripe/                # Stripe integration
│   ├── package.json
│   ├── client.ts
│   ├── webhooks.ts
│   └── components/
├── email-verification/    # Email verification
│   ├── package.json
│   ├── service.ts
│   └── components/
└── google-oauth/          # Google OAuth
    ├── package.json
    ├── api-handler.ts
    └── components/

components/                # UI Components
├── package.json
├── common/
├── auth/
└── stripe/
```

## 🔧 Configuration

### Environment Variables

```env
# Authentication
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key

# Audit System
RETRACED_API_TOKEN=your-retraced-token
RETRACED_PROJECT_ID=your-project-id

# Stripe
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

## 📚 Documentation

Each module has its own comprehensive documentation:

- [Authentication System](./lib/auth/README.md)
- [Audit System](./lib/audit/README.md)
- [Stripe Integration](./lib/stripe/README.md)
- [Email Verification](./lib/email-verification/README.md)
- [Google OAuth](./lib/google-oauth/README.md)
- [UI Components](./components/README.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js Team** - For the amazing framework
- **Radix UI** - For accessible component primitives
- **Stripe** - For the payment processing platform
- **Retraced** - For the audit logging service
- **Tailwind CSS** - For the utility-first CSS framework

---

**Ready to build your next SaaS? Start with these modules! 🚀**
