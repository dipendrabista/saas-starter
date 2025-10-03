# Deployment Guide

This guide covers deploying the SaaS application to production using various platforms.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Redis (optional, for caching)
- Domain name with SSL certificate
- Environment variables configured

### Environment Variables

Copy `.env.example` to `.env.production` and configure:

```bash
# Database
DATABASE_URL="postgresql://user:password@host:5432/saas_starter"

# Multitenancy
MAIN_APP_DOMAIN="yourapp.com"
TENANT_SUBDOMAIN_WILDCARD="*.yourapp.com"

# Authentication
AUTH_SECRET="your-super-secret-jwt-key"
NEXTAUTH_SECRET="your-nextauth-secret"

# Email Service
EMAIL_PROVIDER="resend"
EMAIL_API_KEY="your-resend-api-key"
EMAIL_FROM="noreply@yourapp.com"

# Stripe (for payments)
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# OAuth (optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

## 🐳 Docker Deployment

### Using Docker Compose

1. **Clone and setup:**
```bash
git clone <your-repo>
cd saas-starter
cp .env.example .env.production
# Edit .env.production with your values
```

2. **Build and start:**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

3. **Run database migrations:**
```bash
docker-compose -f docker-compose.prod.yml exec app npx prisma migrate deploy
```

4. **Seed production data:**
```bash
docker-compose -f docker-compose.prod.yml exec app npm run db:seed-production
```

### Manual Docker Build

```bash
# Build the image
docker build -f Dockerfile.prod -t saas-app .

# Run with environment variables
docker run -d \
  --name saas-app \
  -p 3000:3000 \
  --env-file .env.production \
  saas-app
```

## ☁️ Vercel Deployment

### Automatic Deployment

1. **Connect to Vercel:**
   - Push your code to GitHub
   - Connect your repository to Vercel
   - Configure environment variables in Vercel dashboard

2. **Configure domains:**
   - Add your main domain in Vercel
   - Configure wildcard subdomain (*.yourapp.com)

3. **Deploy:**
   - Vercel will automatically deploy on push to main branch

### Manual Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
```

## 🏗️ Railway Deployment

1. **Connect to Railway:**
   - Push your code to GitHub
   - Connect your repository to Railway
   - Add PostgreSQL and Redis services

2. **Configure environment variables:**
   - Set all required environment variables in Railway dashboard

3. **Deploy:**
   - Railway will automatically deploy on push

## 🐙 Fly.io Deployment

1. **Install Fly CLI:**
```bash
curl -L https://fly.io/install.sh | sh
```

2. **Login and create app:**
```bash
fly auth login
fly launch
```

3. **Configure database:**
```bash
fly postgres create
fly postgres attach <postgres-app-name>
```

4. **Deploy:**
```bash
fly deploy
```

## 🗄️ Database Setup

### PostgreSQL

1. **Create database:**
```sql
CREATE DATABASE saas_starter;
CREATE USER saas_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE saas_starter TO saas_user;
```

2. **Run migrations:**
```bash
npx prisma migrate deploy
```

3. **Seed data:**
```bash
npm run db:seed-production
```

### Database Migrations

```bash
# Generate migration
npx prisma migrate dev --name migration_name

# Deploy to production
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset
```

## 🌐 Domain Configuration

### Main Domain Setup

1. **DNS Configuration:**
   - Point your main domain to your server
   - Configure SSL certificate (Let's Encrypt recommended)

2. **Subdomain Wildcard:**
   - Add wildcard DNS record: `*.yourapp.com`
   - Configure SSL for wildcard subdomain

### Custom Domains for Tenants

1. **Tenant Configuration:**
   - Tenants can add custom domains in their settings
   - Update DNS to point to your server

2. **SSL Certificates:**
   - Use Let's Encrypt with DNS challenge
   - Automate certificate renewal

## 📧 Email Configuration

### Resend (Recommended)

1. **Sign up for Resend:**
   - Create account at resend.com
   - Verify your domain
   - Get API key

2. **Configure:**
```env
EMAIL_PROVIDER="resend"
EMAIL_API_KEY="re_..."
EMAIL_FROM="noreply@yourapp.com"
```

### SendGrid

1. **Sign up for SendGrid:**
   - Create account at sendgrid.com
   - Verify sender identity
   - Get API key

2. **Configure:**
```env
EMAIL_PROVIDER="sendgrid"
EMAIL_API_KEY="SG..."
EMAIL_FROM="noreply@yourapp.com"
```

### SMTP

```env
EMAIL_PROVIDER="smtp"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
```

## 💳 Stripe Configuration

1. **Create Stripe Account:**
   - Sign up at stripe.com
   - Complete account verification
   - Get API keys

2. **Configure Webhooks:**
   - Add webhook endpoint: `https://yourapp.com/api/webhooks/stripe`
   - Select events: `customer.subscription.*`, `invoice.*`, `payment_intent.*`

3. **Environment Variables:**
```env
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```

## 🔒 Security Configuration

### SSL/TLS

1. **Let's Encrypt (Recommended):**
```bash
# Install Certbot
sudo apt install certbot

# Get certificate
sudo certbot certonly --nginx -d yourapp.com -d *.yourapp.com
```

2. **Auto-renewal:**
```bash
# Add to crontab
0 12 * * * /usr/bin/certbot renew --quiet
```

### Security Headers

The application includes security headers in middleware:
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block
- Strict-Transport-Security: max-age=31536000

### Rate Limiting

Configured in nginx.conf:
- API endpoints: 10 requests/second
- Login endpoints: 5 requests/minute

## 📊 Monitoring

### Health Checks

The application includes health check endpoints:
- `/api/health` - Application health
- `/api/health/db` - Database connectivity
- `/api/health/redis` - Redis connectivity (if configured)

### Logging

1. **Application Logs:**
   - Structured logging with timestamps
   - Error tracking with Sentry (optional)

2. **Access Logs:**
   - Nginx access logs
   - Application request logs

### Performance Monitoring

1. **Sentry (Optional):**
```env
SENTRY_DSN="https://..."
```

2. **Analytics:**
```env
GOOGLE_ANALYTICS_ID="GA-..."
```

## 🔄 Backup Strategy

### Database Backups

1. **Automated Backups:**
```bash
# Daily backup script
#!/bin/bash
pg_dump saas_starter > backup_$(date +%Y%m%d).sql
```

2. **Cloud Backups:**
   - Use managed database services with automated backups
   - Configure point-in-time recovery

### File Backups

1. **User Uploads:**
   - Use cloud storage (AWS S3, Google Cloud Storage)
   - Configure cross-region replication

2. **Application Files:**
   - Version control for code
   - Regular deployment backups

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection:**
   - Check DATABASE_URL format
   - Verify database server is running
   - Check firewall settings

2. **Email Not Sending:**
   - Verify email provider credentials
   - Check rate limits
   - Review email templates

3. **Subdomain Not Working:**
   - Verify DNS wildcard configuration
   - Check SSL certificate includes wildcard
   - Review nginx configuration

4. **Stripe Webhooks:**
   - Verify webhook endpoint is accessible
   - Check webhook secret matches
   - Review webhook event types

### Debug Mode

Enable debug logging:
```env
NODE_ENV="development"
DEBUG="*"
```

### Logs

View application logs:
```bash
# Docker
docker-compose -f docker-compose.prod.yml logs -f app

# Direct deployment
pm2 logs saas-app
```

## 📈 Scaling

### Horizontal Scaling

1. **Load Balancer:**
   - Use nginx or cloud load balancer
   - Configure sticky sessions if needed

2. **Multiple Instances:**
   - Deploy multiple app instances
   - Use shared Redis for sessions

### Database Scaling

1. **Read Replicas:**
   - Configure read replicas for heavy read workloads
   - Use connection pooling

2. **Database Sharding:**
   - Consider tenant-based sharding for large scale
   - Implement shard routing logic

### Caching

1. **Redis:**
   - Cache frequently accessed data
   - Session storage
   - Rate limiting

2. **CDN:**
   - Use CloudFlare or AWS CloudFront
   - Cache static assets
   - Global distribution

## 🔧 Maintenance

### Regular Tasks

1. **Database Maintenance:**
   - Regular VACUUM and ANALYZE
   - Monitor query performance
   - Update statistics

2. **Security Updates:**
   - Keep dependencies updated
   - Monitor security advisories
   - Regular security audits

3. **Backup Verification:**
   - Test backup restoration
   - Verify backup integrity
   - Document recovery procedures

### Updates

1. **Application Updates:**
```bash
# Pull latest changes
git pull origin main

# Install dependencies
npm install

# Run migrations
npx prisma migrate deploy

# Restart application
pm2 restart saas-app
```

2. **Database Updates:**
```bash
# Generate migration
npx prisma migrate dev --name update_name

# Deploy migration
npx prisma migrate deploy
```

## 📞 Support

For deployment issues:
1. Check application logs
2. Verify environment variables
3. Test database connectivity
4. Review nginx configuration
5. Check SSL certificate validity

For additional help, refer to the documentation or create an issue in the repository.
