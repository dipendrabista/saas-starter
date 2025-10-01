# 🔧 Environment Setup Guide

Complete guide for setting up your development and production environments.

## 📋 Information Checklist

Before you start, you'll need to gather information from these sources:

### ✅ **Required Information**

- [ ] **Stripe Account** - API keys, webhook secret, price IDs
- [ ] **Database** - Connection string (SQLite for dev, PostgreSQL for prod)
- [ ] **NextAuth Secret** - Generated secure random string
- [ ] **Domain/URL** - Your application URL

### ✅ **Optional Information**

- [ ] **Google OAuth** - Client ID and secret (for Google login)
- [ ] **Email Service** - SMTP credentials (for email notifications)
- [ ] **Analytics** - Google Analytics ID (for tracking)
- [ ] **Error Tracking** - Sentry DSN (for error monitoring)

## 🎯 Quick Reference

| Service            | Where to Get                                                 | What You Need                       |
| ------------------ | ------------------------------------------------------------ | ----------------------------------- |
| **Stripe**         | [dashboard.stripe.com](https://dashboard.stripe.com)         | API keys, webhook secret, price IDs |
| **Database**       | Self-hosted or managed service                               | Connection string                   |
| **NextAuth**       | Generate yourself                                            | Random secret string                |
| **Google OAuth**   | [console.cloud.google.com](https://console.cloud.google.com) | Client ID and secret                |
| **Email**          | Gmail, SendGrid, Mailgun                                     | SMTP credentials                    |
| **Analytics**      | [analytics.google.com](https://analytics.google.com)         | Tracking ID                         |
| **Error Tracking** | [sentry.io](https://sentry.io)                               | DSN                                 |

## 📋 Environment Variables

### Required Variables

Create a `.env.local` file in your project root with these variables:

```env
# Database Configuration
DATABASE_URL="file:./dev.db"  # For SQLite (development)
# DATABASE_URL="postgresql://user:password@localhost:5432/saas_starter"  # For PostgreSQL (production)

# NextAuth.js Configuration
NEXTAUTH_URL="http://localhost:3000"  # Your app URL
NEXTAUTH_SECRET="your-super-secret-key-here"  # Generate with: openssl rand -base64 32

# Stripe Configuration (Required for payments)
STRIPE_SECRET_KEY="sk_test_your_stripe_secret_key"
STRIPE_PUBLISHABLE_KEY="pk_test_your_stripe_publishable_key"
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"

# Stripe Price IDs (Replace with your actual price IDs)
STRIPE_PRO_MONTHLY_PRICE_ID="price_test_pro_monthly"
STRIPE_PRO_YEARLY_PRICE_ID="price_test_pro_yearly"
STRIPE_ENTERPRISE_MONTHLY_PRICE_ID="price_test_enterprise_monthly"
STRIPE_ENTERPRISE_YEARLY_PRICE_ID="price_test_enterprise_yearly"
```

### Optional Variables

```env
# Google OAuth (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Email Configuration (Optional)
EMAIL_SERVER_HOST="smtp.gmail.com"
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER="your-email@gmail.com"
EMAIL_SERVER_PASSWORD="your-app-password"
EMAIL_FROM="noreply@yourdomain.com"

# Analytics (Optional)
GOOGLE_ANALYTICS_ID="GA-XXXXXXXXX"

# Sentry (Optional - for error tracking)
SENTRY_DSN="your-sentry-dsn"
```

## 🔐 Security Best Practices

### 1. Generate Secure Secrets

**NextAuth Secret:**

```bash
openssl rand -base64 32
```

**Database Password:**

```bash
openssl rand -base64 16
```

### 2. Environment File Security

- ✅ Never commit `.env.local` to version control
- ✅ Use different secrets for development and production
- ✅ Rotate secrets regularly
- ✅ Use environment-specific files (`.env.development`, `.env.production`)

### 3. Production Security

```env
# Production environment variables
NODE_ENV="production"
NEXTAUTH_URL="https://yourdomain.com"
DATABASE_URL="postgresql://user:password@prod-db:5432/saas_starter"
STRIPE_SECRET_KEY="sk_live_your_live_stripe_key"  # Use live keys in production
```

## 🗄️ Database Setup

### SQLite (Development)

**For local development, SQLite is the easiest option:**

```env
DATABASE_URL="file:./dev.db"
```

**Setup commands:**

```bash
npx prisma generate
npx prisma migrate dev
npm run db:seed
```

### PostgreSQL (Production)

**Option 1: Self-hosted PostgreSQL**

1. **Install PostgreSQL**

   ```bash
   # Ubuntu/Debian
   sudo apt-get install postgresql postgresql-contrib

   # macOS
   brew install postgresql

   # Windows
   # Download from https://www.postgresql.org/download/windows/
   ```

2. **Create Database and User**

   ```bash
   # Connect to PostgreSQL
   sudo -u postgres psql

   # Create database
   CREATE DATABASE saas_starter;

   # Create user
   CREATE USER saas_user WITH PASSWORD 'your_secure_password';

   # Grant privileges
   GRANT ALL PRIVILEGES ON DATABASE saas_starter TO saas_user;

   # Exit
   \q
   ```

3. **Environment Variable**
   ```env
   DATABASE_URL="postgresql://saas_user:your_secure_password@localhost:5432/saas_starter"
   ```

**Option 2: Managed PostgreSQL Services**

**Vercel Postgres:**

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Create a new project
3. Go to "Storage" tab
4. Create a Postgres database
5. Copy the connection string

**Supabase:**

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings → Database
4. Copy the connection string

**PlanetScale:**

1. Go to [planetscale.com](https://planetscale.com)
2. Create a new database
3. Get the connection string from the dashboard

**Railway:**

1. Go to [railway.app](https://railway.app)
2. Create a new PostgreSQL service
3. Copy the connection string

**Setup commands:**

```bash
# Run migrations
npx prisma migrate deploy
npx prisma generate
```

### Database Configuration Options

**Connection Pooling:**

```env
DATABASE_URL="postgresql://user:password@localhost:5432/saas_starter?connection_limit=5&pool_timeout=20"
```

**SSL Configuration:**

```env
DATABASE_URL="postgresql://user:password@localhost:5432/saas_starter?sslmode=require"
```

## 💳 Stripe Configuration

### 1. Create Stripe Account

**Step-by-step process:**

1. **Sign up for Stripe**
   - Go to [stripe.com](https://stripe.com)
   - Click "Start now" or "Sign up"
   - Enter your email and create a password
   - Verify your email address

2. **Complete Account Setup**
   - Fill in your business information
   - Add your business address
   - Provide tax information (if required)
   - Verify your identity (may require ID upload)

3. **Get Your API Keys**
   - Go to [Stripe Dashboard](https://dashboard.stripe.com)
   - Click on "Developers" in the left sidebar
   - Click on "API keys"
   - Copy your **Publishable key** (starts with `pk_test_`)
   - Copy your **Secret key** (starts with `sk_test_`)
   - ⚠️ **Important**: Never share your secret key publicly

4. **Create Products and Prices**
   - Go to "Products" in the left sidebar
   - Click "Add product"
   - Create your plans (Free, Pro, Enterprise)
   - For each paid plan, create a price
   - Copy the **Price ID** (starts with `price_`)

### 2. Test vs Live Keys

**Development (Test Keys):**

```env
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

**Production (Live Keys):**

```env
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_PUBLISHABLE_KEY="pk_live_..."
```

### 3. Webhook Setup

**Local Development:**

1. **Install Stripe CLI**
   - Download from [stripe.com/docs/stripe-cli](https://stripe.com/docs/stripe-cli)
   - Or install via package manager:

     ```bash
     # macOS
     brew install stripe/stripe-cli/stripe

     # Windows (using Chocolatey)
     choco install stripe-cli

     # Linux
     wget https://github.com/stripe/stripe-cli/releases/latest/download/stripe_X.X.X_linux_x86_64.tar.gz
     ```

2. **Login to Stripe CLI**

   ```bash
   stripe login
   ```

3. **Start Webhook Listener**

   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

   - Copy the webhook signing secret (starts with `whsec_`)
   - Add it to your `.env.local` file

**Production:**

1. **Add Webhook Endpoint**
   - Go to [Stripe Dashboard](https://dashboard.stripe.com)
   - Click "Developers" → "Webhooks"
   - Click "Add endpoint"
   - Enter URL: `https://yourdomain.com/api/webhooks/stripe`
   - Select events:
     - `checkout.session.completed`
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`

2. **Get Webhook Secret**
   - Click on your webhook endpoint
   - Click "Reveal" next to "Signing secret"
   - Copy the secret (starts with `whsec_`)
   - Add to your production environment variables

## 🔑 Authentication Setup

### NextAuth.js Configuration

**Basic Setup:**

```env
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"
```

**How to Generate NEXTAUTH_SECRET:**

1. **Using OpenSSL (Recommended)**

   ```bash
   openssl rand -base64 32
   ```

2. **Using Node.js**

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

3. **Online Generator**
   - Go to [generate-secret.vercel.app](https://generate-secret.vercel.app/32)
   - Copy the generated secret

4. **Manual Generation**
   - Use any random string generator
   - Minimum 32 characters recommended
   - Use letters, numbers, and special characters

**Example:**

```env
NEXTAUTH_SECRET="XyZ123AbC456DeF789GhI012JkL345MnO678PqR901StU234VwX567YzA890"
```

### Google OAuth Setup

**Step-by-step process:**

1. **Create Google Cloud Project**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Click "Select a project" → "New Project"
   - Enter project name (e.g., "SaaS Starter")
   - Click "Create"

2. **Enable Google+ API**
   - In the project dashboard, go to "APIs & Services" → "Library"
   - Search for "Google+ API"
   - Click on it and press "Enable"

3. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth 2.0 Client IDs"
   - Choose "Web application"
   - Enter name (e.g., "SaaS Starter Web Client")

4. **Configure Authorized Redirect URIs**
   - Add these URIs:
     - `http://localhost:3000/api/auth/callback/google` (development)
     - `https://yourdomain.com/api/auth/callback/google` (production)
   - Click "Create"

5. **Get Your Credentials**
   - Copy the **Client ID** (starts with numbers and ends with `.apps.googleusercontent.com`)
   - Copy the **Client Secret** (long random string)
   - Add to your `.env.local` file:

```env
GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### Email Authentication Setup

**Gmail SMTP Setup:**

1. **Enable 2-Factor Authentication**
   - Go to [Google Account Security](https://myaccount.google.com/security)
   - Enable 2-Step Verification if not already enabled

2. **Generate App Password**
   - Go to [Google Account Security](https://myaccount.google.com/security)
   - Click "App passwords" (under "Signing in to Google")
   - Select "Mail" and "Other (custom name)"
   - Enter name: "SaaS Starter"
   - Copy the generated 16-character password

3. **Configure Environment Variables**

```env
EMAIL_SERVER_HOST="smtp.gmail.com"
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER="your-email@gmail.com"
EMAIL_SERVER_PASSWORD="your-16-character-app-password"  # Use App Password, not regular password
EMAIL_FROM="noreply@yourdomain.com"
```

**Alternative Email Providers:**

**SendGrid:**

```env
EMAIL_SERVER_HOST="smtp.sendgrid.net"
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER="apikey"
EMAIL_SERVER_PASSWORD="your-sendgrid-api-key"
EMAIL_FROM="noreply@yourdomain.com"
```

**Mailgun:**

```env
EMAIL_SERVER_HOST="smtp.mailgun.org"
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER="your-mailgun-smtp-username"
EMAIL_SERVER_PASSWORD="your-mailgun-smtp-password"
EMAIL_FROM="noreply@yourdomain.com"
```

## 🚀 Deployment Environment Variables

### Vercel Deployment

1. Go to your Vercel project dashboard
2. Navigate to Settings > Environment Variables
3. Add all required variables
4. Set environment (Production, Preview, Development)

### Docker Deployment

**Docker Compose:**

```yaml
environment:
  - DATABASE_URL=postgresql://user:password@db:5432/saas_starter
  - NEXTAUTH_URL=https://yourdomain.com
  - NEXTAUTH_SECRET=your-secret
  - STRIPE_SECRET_KEY=sk_live_...
```

### Environment-Specific Files

**Development (.env.development):**

```env
NODE_ENV=development
NEXTAUTH_URL=http://localhost:3000
DATABASE_URL=file:./dev.db
```

**Production (.env.production):**

```env
NODE_ENV=production
NEXTAUTH_URL=https://yourdomain.com
DATABASE_URL=postgresql://user:password@prod-db:5432/saas_starter
```

## 🔍 Environment Validation

Create a validation script to check all required variables:

```typescript
// lib/env.ts
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string(),
  NEXTAUTH_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(32),
  STRIPE_SECRET_KEY: z.string().startsWith('sk_'),
  STRIPE_PUBLISHABLE_KEY: z.string().startsWith('pk_'),
  STRIPE_WEBHOOK_SECRET: z.string().startsWith('whsec_'),
});

export const env = envSchema.parse(process.env);
```

## 🛠️ Development Tools

### Environment Variable Management

**Using dotenv-cli:**

```bash
npm install -g dotenv-cli
dotenv -e .env.local npm run dev
```

**Using cross-env:**

```bash
npm install cross-env
cross-env NODE_ENV=development npm run dev
```

### Environment Testing

```bash
# Test environment variables
npm run env:check

# Validate configuration
npm run config:validate
```

## 📝 Environment Checklist

### Development Setup

- [ ] `.env.local` file created
- [ ] Database URL configured
- [ ] NextAuth secret generated
- [ ] Stripe test keys added
- [ ] Google OAuth configured (optional)
- [ ] Database migrations run
- [ ] Development server starts successfully

### Production Setup

- [ ] Production database configured
- [ ] Live Stripe keys added
- [ ] Webhook endpoints configured
- [ ] SSL certificates installed
- [ ] Environment variables set in deployment platform
- [ ] Database migrations deployed
- [ ] Application deployed and accessible

## 🆘 Troubleshooting

### Common Issues

**"Environment variable not found" error:**

- Check variable name spelling
- Ensure `.env.local` is in project root
- Restart development server after changes

**Database connection failed:**

- Verify DATABASE_URL format
- Check database server is running
- Ensure database exists

**Stripe webhook errors:**

- Verify webhook secret matches
- Check webhook endpoint URL
- Ensure webhook events are enabled

**Authentication not working:**

- Check NEXTAUTH_SECRET is set
- Verify OAuth provider configuration
- Ensure callback URLs are correct

## 📚 Additional Resources

- [NextAuth.js Documentation](https://next-auth.js.org)
- [Stripe Documentation](https://stripe.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)

---

**Next Steps:**

- [Quick Start Guide](./QUICK_START.md)
- [Payment System Setup](../payment-system/SETUP_GUIDE.md)
- [Features Documentation](../features/FEATURES.md)
