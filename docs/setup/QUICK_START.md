# 🚀 Quick Start Guide

Get your SaaS Starter project up and running in minutes!

## 📋 Prerequisites

Before you begin, make sure you have:

- **Node.js** 18.0 or later
- **npm** or **yarn** package manager
- **Git** for version control
- **Stripe account** (for payments)
- **Database** (SQLite for development, PostgreSQL for production)

## ⚡ Quick Setup (5 minutes)

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd nextjs-saas-starter
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Environment Setup

Copy the example environment file:

```bash
cp env.example .env.local
```

Edit `.env.local` with your configuration:

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Stripe (for payments)
STRIPE_SECRET_KEY="sk_test_your_stripe_secret_key"
STRIPE_PUBLISHABLE_KEY="pk_test_your_stripe_publishable_key"
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"

# Google OAuth (optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### 4. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# (Optional) Seed the database
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

## 🎯 What's Next?

### For Payment Integration
1. Set up your Stripe account
2. Create products and prices in Stripe dashboard
3. Update price IDs in `lib/stripe/config.ts`
4. Follow the [Payment System Setup Guide](../payment-system/SETUP_GUIDE.md)

### For Customization
1. Explore the [Features Documentation](../features/FEATURES.md)
2. Customize themes in `app/globals.css`
3. Modify components in `components/` directory

### For Production Deployment
1. Set up production database
2. Configure production environment variables
3. Deploy to Vercel, Netlify, or your preferred platform

## 🐛 Troubleshooting

### Common Issues

**Database connection error:**
```bash
# Make sure the database file exists
npx prisma db push
```

**Stripe webhook errors:**
- Check your webhook endpoint URL
- Verify webhook secret in environment variables
- Use Stripe CLI for local testing: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`

**Authentication issues:**
- Verify NEXTAUTH_SECRET is set
- Check OAuth provider configuration
- Ensure callback URLs are correct

### Getting Help

1. Check the [troubleshooting section](../payment-system/README.md#troubleshooting)
2. Review error logs in the terminal
3. Check browser console for client-side errors
4. Open an issue on GitHub

## 📚 Additional Resources

- [Payment System Documentation](../payment-system/README.md)
- [Features Overview](../features/FEATURES.md)
- [Usage Examples](../payment-system/USAGE_EXAMPLES.md)
- [API Documentation](../payment-system/)

## 🎉 Success!

If you see the homepage at `http://localhost:3000`, congratulations! Your SaaS Starter is ready for development.

**Next steps:**
- Customize the design
- Add your features
- Set up payments
- Deploy to production

Happy coding! 🚀
