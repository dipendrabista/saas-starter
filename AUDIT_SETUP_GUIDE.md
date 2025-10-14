# 🔍 Audit System API Keys Setup Guide

Full Saas Starter मा integrated audit system को लागि API keys setup गर्ने comprehensive guide।

## 📋 Required API Keys

### 1. **Retraced API Keys** (Primary Audit Service)

```env
# Required for audit logging
RETRACED_API_TOKEN=your_retraced_api_token_here
RETRACED_PROJECT_ID=your_retraced_project_id_here
RETRACED_ENDPOINT=https://api.retraced.io
```

### 2. **Audit System Configuration**

```env
# Enable/Disable audit logging
ENABLE_AUDIT_LOGGING=true

# Feature flags
AUDIT_LOG_REQUESTS=true
AUDIT_LOG_RESPONSES=false
AUDIT_LOG_ERRORS=true
AUDIT_LOG_INTERACTIONS=true

# Logging configuration
AUDIT_LOG_LEVEL=info
AUDIT_MAX_RETRIES=3
AUDIT_RETRY_DELAY=1000
AUDIT_BATCH_SIZE=100
AUDIT_FLUSH_INTERVAL=5000

# Performance settings
AUDIT_MAX_CONCURRENT=10
AUDIT_REQUEST_TIMEOUT=5000
AUDIT_ENABLE_CACHING=true
AUDIT_CACHE_SIZE=1000
AUDIT_CACHE_TTL=300000

# Retention settings
AUDIT_RETENTION_ENABLED=true
AUDIT_RETENTION_DAYS=365
AUDIT_CRITICAL_RETENTION_DAYS=2555
AUDIT_LOW_RETENTION_DAYS=90

# Alerting settings
AUDIT_ALERTING_ENABLED=true
AUDIT_ALERT_CHANNELS=email,slack
AUDIT_FAILED_LOGIN_THRESHOLD=5
AUDIT_ERROR_RATE_THRESHOLD=0.1
AUDIT_SUSPICIOUS_THRESHOLD=10

# Development settings
AUDIT_DEBUG=false
AUDIT_MOCK_MODE=false
AUDIT_LOG_TO_CONSOLE=false
AUDIT_SKIP_VALIDATION=false
```

## 🚀 Step-by-Step Setup

### Step 1: Retraced Account Setup

1. **Sign up at [Retraced.io](https://retraced.io)**
   - Go to https://retraced.io
   - Create a new account
   - Verify your email

2. **Create a New Project**
   - Login to Retraced dashboard
   - Click "Create New Project"
   - Enter project name: "SaaS Starter Audit"
   - Select plan (Free tier available)

3. **Get API Credentials**
   - Go to Project Settings
   - Copy your API Token
   - Copy your Project ID
   - Note the endpoint URL

### Step 2: Environment Configuration

1. **Create/Update `.env.local` file:**

```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/saas_starter"

# NextAuth.js
NEXTAUTH_SECRET="your-nextauth-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# Audit System - Retraced
RETRACED_API_TOKEN="rt_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
RETRACED_PROJECT_ID="proj_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
RETRACED_ENDPOINT="https://api.retraced.io"

# Audit System - Configuration
ENABLE_AUDIT_LOGGING=true
AUDIT_LOG_REQUESTS=true
AUDIT_LOG_ERRORS=true
AUDIT_LOG_INTERACTIONS=true
AUDIT_LOG_LEVEL=info
AUDIT_ALERTING_ENABLED=true
```

### Step 3: Verify Configuration

1. **Check if audit is enabled:**
```typescript
import { isAuditEnabled } from '@/lib/audit/config';

if (isAuditEnabled()) {
  console.log('✅ Audit system is properly configured');
} else {
  console.log('❌ Audit system configuration issues');
}
```

2. **Test audit logging:**
```typescript
import { audit } from '@/lib/audit/service';

// Test log
await audit.log({
  action: 'test.audit_setup',
  severity: 'low',
  message: 'Audit system test',
  metadata: { test: true }
});
```

## 🔧 Alternative Audit Services

### Option 1: Custom Database Logging

यदि तपाईं Retraced use गर्न चाहनुहुन्न भने, custom database logging setup गर्न सक्नुहुन्छ:

```env
# Disable Retraced
ENABLE_AUDIT_LOGGING=false
AUDIT_MOCK_MODE=true

# Use database logging instead
AUDIT_LOG_TO_CONSOLE=true
AUDIT_DEBUG=true
```

### Option 2: Other Audit Services

**Splunk:**
```env
SPLUNK_TOKEN=your_splunk_token
SPLUNK_ENDPOINT=https://your-splunk-instance.com
```

**Datadog:**
```env
DATADOG_API_KEY=your_datadog_api_key
DATADOG_APP_KEY=your_datadog_app_key
```

**New Relic:**
```env
NEW_RELIC_LICENSE_KEY=your_new_relic_license_key
NEW_RELIC_APP_NAME=SaaS Starter
```

## 📊 Audit Events Tracked

### Authentication Events
- `auth.login` - User login
- `auth.logout` - User logout
- `auth.password_reset` - Password reset
- `auth.account_locked` - Account locked

### User Management Events
- `user.created` - New user created
- `user.updated` - User profile updated
- `user.deleted` - User deleted
- `user.role_changed` - User role changed

### File Management Events
- `file.uploaded` - File uploaded
- `file.downloaded` - File downloaded
- `file.deleted` - File deleted
- `file.shared` - File shared

### System Events
- `system.error` - System error
- `system.maintenance` - System maintenance
- `system.backup` - System backup
- `system.security_alert` - Security alert

## 🛡️ Security Considerations

### 1. **API Key Security**
- Never commit API keys to version control
- Use environment variables only
- Rotate keys regularly
- Use different keys for different environments

### 2. **Data Privacy**
- Sensitive data is automatically redacted
- Passwords, tokens, and keys are filtered out
- User PII is handled according to privacy policies

### 3. **Access Control**
- Audit logs are only accessible to authorized users
- Role-based access to audit dashboard
- API endpoints are protected

## 🔍 Monitoring & Alerts

### Critical Events (Auto-alert)
- `user.deleted`
- `tenant.deleted`
- `system.security_alert`
- `auth.account_locked`
- `billing.payment_failed`

### Alert Channels
- Email notifications
- Slack integration
- Webhook endpoints
- SMS alerts (premium)

## 📈 Performance Optimization

### 1. **Batch Processing**
- Events are batched for efficiency
- Configurable batch size and flush interval
- Async processing to avoid blocking

### 2. **Caching**
- Response caching enabled by default
- Configurable cache size and TTL
- Reduces API calls to Retraced

### 3. **Retry Logic**
- Automatic retry for failed requests
- Exponential backoff
- Configurable retry limits

## 🚨 Troubleshooting

### Common Issues

**1. "RETRACED_API_TOKEN is required"**
```bash
# Check if token is set
echo $RETRACED_API_TOKEN

# Verify in .env.local
cat .env.local | grep RETRACED
```

**2. "Audit system configuration issues"**
```typescript
import { validateAuditConfig } from '@/lib/audit/config';
validateAuditConfig(); // Check for specific errors
```

**3. "Failed to send audit event"**
- Check network connectivity
- Verify API token validity
- Check Retraced service status
- Review rate limits

### Debug Mode

Enable debug mode for troubleshooting:

```env
AUDIT_DEBUG=true
AUDIT_LOG_TO_CONSOLE=true
AUDIT_MOCK_MODE=true
```

## 📚 Additional Resources

- [Retraced Documentation](https://docs.retraced.io)
- [Audit System API Reference](./lib/audit/README.md)
- [Security Best Practices](./docs/SECURITY.md)
- [Performance Tuning Guide](./docs/PERFORMANCE.md)

## 🆘 Support

यदि तपाईंलाई audit system setup मा कुनै समस्या आयो भने:

1. **Check logs** - Enable debug mode
2. **Verify configuration** - Run validation
3. **Test connectivity** - Check API endpoints
4. **Contact support** - Create issue in repository

---

**Note:** यो guide Full Saas Starter को audit system को लागि specifically designed छ। अन्य projects को लागि configuration adjust गर्नु पर्छ।
