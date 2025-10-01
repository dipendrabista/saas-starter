# 🚀 Deployment Guide

Complete guide for deploying your SaaS Starter application to production.

## 📋 Pre-Deployment Checklist

Before deploying, ensure you have:

- [ ] Production database configured
- [ ] Environment variables set
- [ ] Stripe live keys configured
- [ ] Domain name ready
- [ ] SSL certificate (if self-hosting)
- [ ] Webhook endpoints configured

## 🌐 Deployment Options

### 1. Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

#### Setup Steps

1. **Connect Repository**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Login to Vercel
   vercel login
   
   # Deploy
   vercel
   ```

2. **Configure Environment Variables**
   - Go to Vercel Dashboard > Project Settings > Environment Variables
   - Add all required variables:
     ```
     DATABASE_URL=postgresql://user:password@host:5432/db
     NEXTAUTH_URL=https://yourdomain.vercel.app
     NEXTAUTH_SECRET=your-secret-key
     STRIPE_SECRET_KEY=sk_live_...
     STRIPE_PUBLISHABLE_KEY=pk_live_...
     STRIPE_WEBHOOK_SECRET=whsec_...
     ```

3. **Database Setup**
   ```bash
   # Run migrations
   npx prisma migrate deploy
   
   # Generate Prisma client
   npx prisma generate
   ```

4. **Custom Domain (Optional)**
   - Add domain in Vercel Dashboard
   - Update DNS records
   - Update NEXTAUTH_URL

#### Vercel Configuration

**vercel.json:**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "env": {
    "DATABASE_URL": "@database-url",
    "NEXTAUTH_SECRET": "@nextauth-secret"
  }
}
```

### 2. Netlify

#### Setup Steps

1. **Build Configuration**
   ```toml
   # netlify.toml
   [build]
     command = "npm run build"
     publish = ".next"
   
   [build.environment]
     NODE_VERSION = "18"
   
   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

2. **Environment Variables**
   - Set in Netlify Dashboard > Site Settings > Environment Variables
   - Same variables as Vercel

3. **Deploy**
   ```bash
   # Connect to Git repository
   # Netlify will auto-deploy on push
   ```

### 3. Docker Deployment

#### Dockerfile

```dockerfile
# Dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

#### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/saas_starter
      - NEXTAUTH_URL=https://yourdomain.com
      - NEXTAUTH_SECRET=your-secret
      - STRIPE_SECRET_KEY=sk_live_...
    depends_on:
      - db

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=saas_starter
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

#### Deploy with Docker

```bash
# Build and run
docker-compose up -d

# Run migrations
docker-compose exec app npx prisma migrate deploy
```

### 4. AWS Deployment

#### Using AWS Amplify

1. **Connect Repository**
   - Go to AWS Amplify Console
   - Connect your Git repository
   - Configure build settings

2. **Build Settings**
   ```yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - npm ci
       build:
         commands:
           - npm run build
     artifacts:
       baseDirectory: .next
       files:
         - '**/*'
     cache:
       paths:
         - node_modules/**/*
   ```

3. **Environment Variables**
   - Set in Amplify Console > App Settings > Environment Variables

#### Using AWS ECS

1. **Create ECS Task Definition**
2. **Set up Application Load Balancer**
3. **Configure RDS Database**
4. **Deploy with ECS Service**

### 5. DigitalOcean App Platform

#### Setup Steps

1. **Create App**
   - Connect Git repository
   - Select Node.js buildpack

2. **Configure Build**
   ```yaml
   # .do/app.yaml
   name: saas-starter
   services:
   - name: web
     source_dir: /
     github:
       repo: your-username/your-repo
       branch: main
     run_command: npm start
     environment_slug: node-js
     instance_count: 1
     instance_size_slug: basic-xxs
     envs:
     - key: NODE_ENV
       value: production
     - key: DATABASE_URL
       value: ${db.DATABASE_URL}
   databases:
   - name: db
     engine: PG
     version: "13"
   ```

## 🗄️ Database Deployment

### PostgreSQL Setup

#### Using Managed Services

**Vercel Postgres:**
```bash
# Install Vercel Postgres
vercel storage create postgres

# Get connection string
vercel env add DATABASE_URL
```

**Supabase:**
1. Create project at [supabase.com](https://supabase.com)
2. Get connection string from Settings > Database
3. Add to environment variables

**PlanetScale:**
1. Create database at [planetscale.com](https://planetscale.com)
2. Get connection string
3. Configure branching strategy

#### Self-Hosted PostgreSQL

```bash
# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib

# Create database
sudo -u postgres createdb saas_starter

# Create user
sudo -u postgres createuser --interactive

# Set password
sudo -u postgres psql
ALTER USER your_user PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE saas_starter TO your_user;
```

### Database Migrations

```bash
# Run migrations in production
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate

# (Optional) Seed production data
npm run db:seed
```

## 🔐 SSL and Security

### SSL Certificates

**Let's Encrypt (Free):**
```bash
# Install certbot
sudo apt-get install certbot

# Get certificate
sudo certbot certonly --standalone -d yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

**Cloudflare (Recommended):**
1. Add domain to Cloudflare
2. Enable SSL/TLS encryption
3. Set SSL mode to "Full (strict)"

### Security Headers

**next.config.js:**
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
```

## 📊 Monitoring and Analytics

### Error Tracking

**Sentry Setup:**
```bash
npm install @sentry/nextjs
```

```javascript
// sentry.client.config.js
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 1.0,
});
```

### Performance Monitoring

**Vercel Analytics:**
```bash
npm install @vercel/analytics
```

```javascript
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### Uptime Monitoring

- **UptimeRobot** - Free uptime monitoring
- **Pingdom** - Advanced monitoring
- **StatusCake** - Comprehensive monitoring

## 🔄 CI/CD Pipeline

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm test
      
      - name: Build application
        run: npm run build
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

## 🚨 Post-Deployment Checklist

### Immediate Checks

- [ ] Application loads correctly
- [ ] Authentication works
- [ ] Database connections established
- [ ] Stripe payments functional
- [ ] Webhooks receiving events
- [ ] SSL certificate valid
- [ ] Environment variables loaded

### Performance Checks

- [ ] Page load times acceptable
- [ ] Database queries optimized
- [ ] Images optimized
- [ ] CDN configured
- [ ] Caching enabled

### Security Checks

- [ ] HTTPS enforced
- [ ] Security headers set
- [ ] Environment variables secure
- [ ] Database access restricted
- [ ] API endpoints protected

## 🆘 Troubleshooting

### Common Deployment Issues

**Build Failures:**
- Check Node.js version compatibility
- Verify all dependencies installed
- Check for TypeScript errors

**Database Connection Issues:**
- Verify DATABASE_URL format
- Check database server accessibility
- Ensure firewall rules allow connections

**Environment Variable Issues:**
- Verify all required variables set
- Check variable names match exactly
- Restart application after changes

**Stripe Webhook Issues:**
- Verify webhook endpoint URL
- Check webhook secret matches
- Ensure webhook events enabled

### Debug Commands

```bash
# Check environment variables
vercel env ls

# View logs
vercel logs

# Check database connection
npx prisma db pull

# Test webhook locally
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## 📚 Additional Resources

- [Vercel Deployment Guide](https://vercel.com/docs/concepts/deployments)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [AWS Deployment Guide](https://aws.amazon.com/getting-started/hands-on/deploy-nodejs-web-app/)

---

**Next Steps:**
- [Environment Setup](./ENVIRONMENT_SETUP.md)
- [Payment System Setup](../payment-system/SETUP_GUIDE.md)
- [Monitoring and Maintenance](./MONITORING.md)
