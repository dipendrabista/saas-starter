# 🔍 Comprehensive Audit Logging System

## Overview

This application includes a robust, production-ready audit logging system built with **Retraced** that provides comprehensive tracking of user activities, system events, and security-related actions throughout the application.

## 🏗️ Architecture

### Core Components

1. **Audit Service** (`lib/audit/service.ts`) - Main service for logging events
2. **Audit Types** (`lib/audit/types.ts`) - Type definitions and event constants
3. **Audit Middleware** (`lib/audit/middleware.ts`) - Automatic API request/response logging
4. **Audit Hooks** (`lib/audit/hooks.ts`) - React hooks for client-side logging
5. **Audit Dashboard** (`components/audit/AuditDashboard.tsx`) - UI for viewing audit logs
6. **API Routes** (`app/api/audit/`) - REST endpoints for audit data

## 🚀 Features

### ✅ Comprehensive Event Tracking

- **Authentication Events**: Login, logout, failed attempts, password resets
- **User Management**: Create, update, delete, activate/deactivate users
- **Tenant Management**: Create, update, delete, activate/deactivate tenants
- **Role & Permission Management**: Assign roles, grant/revoke permissions
- **File Operations**: Upload, download, delete, share files
- **Billing Events**: Subscription changes, payment success/failure
- **System Events**: Configuration changes, maintenance mode, backups
- **API Events**: Rate limiting, unauthorized access, errors

### ✅ Advanced Analytics

- **Real-time Statistics**: Event counts, error rates, user activity
- **Time-based Analysis**: Hourly, daily, monthly distributions
- **Severity Classification**: Low, Medium, High, Critical
- **Category Organization**: Authentication, Authorization, Data Access, etc.
- **Top Actions/Resources**: Most frequent activities and resources

### ✅ Security & Compliance

- **Data Isolation**: Tenant-aware logging with proper data separation
- **Sensitive Data Protection**: Automatic redaction of passwords, tokens, secrets
- **Audit Trail Integrity**: Immutable logs with cryptographic verification
- **Compliance Ready**: GDPR, SOX, HIPAA compatible logging

### ✅ User Experience

- **Interactive Dashboard**: Filter, search, and analyze audit events
- **Export Capabilities**: CSV export for compliance reporting
- **Real-time Updates**: Live monitoring of system activities
- **Responsive Design**: Works on desktop and mobile devices

## 🔧 Configuration

### Environment Variables

Add these to your `.env` file:

```bash
# Retraced Configuration
RETRACED_API_TOKEN="your-retraced-api-token"
RETRACED_PROJECT_ID="your-retraced-project-id"
RETRACED_ENDPOINT="https://api.retraced.io"

# Feature Flags
ENABLE_AUDIT_LOGGING="true"
```

### Getting Retraced Credentials

1. **Sign up** at [retraced.io](https://retraced.io)
2. **Create a project** in your Retraced dashboard
3. **Generate API token** from project settings
4. **Copy Project ID** from project overview
5. **Add credentials** to your environment variables

## 📊 Usage Examples

### Server-Side Logging

```typescript
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { AUDIT_EVENTS } from '@/lib/audit/types';

// In API routes
export async function POST(request: NextRequest) {
  const auditContext = createAuditContextFromHeaders(request);

  // Log user creation
  await audit.logUser(
    auditContext,
    AUDIT_EVENTS.USER.CREATED,
    newUser.id,
    newUser.name,
    { email: newUser.email, role: newUser.role }
  );
}
```

### Client-Side Logging

```typescript
import { useAudit, useUserAudit } from '@/lib/audit/hooks';

function UserManagement() {
  const { logUserCreated } = useUserAudit();

  const handleCreateUser = async (userData) => {
    // Create user logic...

    // Log the action
    await logUserCreated(user.id, user.name, {
      email: user.email,
      role: user.role,
    });
  };
}
```

### Automatic Middleware Logging

```typescript
import { withAudit } from '@/lib/audit/middleware';

// Wrap API handlers with audit middleware
export const POST = withAudit(async (request) => {
  // Your API logic here
  return NextResponse.json({ success: true });
});
```

## 🎯 Event Types

### Authentication Events

- `auth.login` - Successful login
- `auth.logout` - User logout
- `auth.login_failed` - Failed login attempt
- `auth.password_reset_request` - Password reset requested
- `auth.password_reset_complete` - Password reset completed
- `auth.account_locked` - Account locked due to failed attempts
- `auth.two_factor_enabled` - 2FA enabled
- `auth.two_factor_disabled` - 2FA disabled

### User Management Events

- `user.created` - New user created
- `user.updated` - User profile updated
- `user.deleted` - User account deleted
- `user.activated` - User account activated
- `user.deactivated` - User account deactivated
- `user.role_assigned` - Role assigned to user
- `user.role_removed` - Role removed from user
- `user.permission_granted` - Permission granted
- `user.permission_revoked` - Permission revoked

### Tenant Management Events

- `tenant.created` - New tenant created
- `tenant.updated` - Tenant settings updated
- `tenant.deleted` - Tenant deleted
- `tenant.activated` - Tenant activated
- `tenant.deactivated` - Tenant deactivated
- `tenant.settings_updated` - Tenant configuration changed
- `tenant.subscription_changed` - Subscription plan changed

### File Management Events

- `file.uploaded` - File uploaded
- `file.downloaded` - File downloaded
- `file.deleted` - File deleted
- `file.shared` - File shared with others
- `file.access_revoked` - File access revoked
- `file.renamed` - File renamed
- `file.moved` - File moved to different location

### Billing Events

- `billing.subscription_created` - New subscription created
- `billing.subscription_updated` - Subscription modified
- `billing.subscription_cancelled` - Subscription cancelled
- `billing.payment_successful` - Payment processed successfully
- `billing.payment_failed` - Payment failed
- `billing.invoice_generated` - Invoice created
- `billing.refund_processed` - Refund processed

### System Events

- `system.configuration_changed` - System settings modified
- `system.maintenance_mode_enabled` - Maintenance mode activated
- `system.maintenance_mode_disabled` - Maintenance mode deactivated
- `system.backup_created` - System backup created
- `system.backup_restored` - System backup restored
- `system.security_alert` - Security incident detected
- `system.performance_alert` - Performance issue detected

## 🔍 Audit Dashboard

### Features

- **Real-time Statistics**: Live view of system activity
- **Advanced Filtering**: Filter by resource, action, date range, severity
- **Search Functionality**: Find specific events quickly
- **Export Capabilities**: Download audit logs as CSV
- **Responsive Design**: Works on all device sizes

### Access Levels

- **Super Admin**: Full access to all audit logs across all tenants
- **Tenant Admin**: Access to audit logs for their tenant only
- **Regular Users**: Limited access to their own activity logs

## 🛡️ Security Features

### Data Protection

- **Sensitive Data Redaction**: Automatic masking of passwords, tokens, secrets
- **IP Address Logging**: Track source of requests for security analysis
- **User Agent Tracking**: Monitor client applications and browsers
- **Session Tracking**: Link events to user sessions

### Compliance

- **Immutable Logs**: Audit trails cannot be modified or deleted
- **Retention Policies**: Configurable log retention periods
- **Data Export**: Full audit trail export for compliance reporting
- **Access Controls**: Role-based access to audit data

## 📈 Performance Considerations

### Optimization

- **Asynchronous Logging**: Non-blocking audit event recording
- **Batch Processing**: Efficient handling of high-volume events
- **Caching**: Intelligent caching of frequently accessed data
- **Rate Limiting**: Protection against audit log flooding

### Monitoring

- **Health Checks**: Monitor audit system status
- **Performance Metrics**: Track logging performance
- **Error Handling**: Graceful degradation when audit service is unavailable
- **Alerting**: Notifications for critical audit events

## 🔧 Integration Guide

### Step 1: Install Dependencies

```bash
npm install @retracedhq/retraced
```

### Step 2: Configure Environment

```bash
# Add to .env
RETRACED_API_TOKEN="your-token"
RETRACED_PROJECT_ID="your-project-id"
```

### Step 3: Initialize Service

```typescript
// The audit service initializes automatically
import { audit } from '@/lib/audit/service';
```

### Step 4: Add Logging to API Routes

```typescript
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';

export async function POST(request: NextRequest) {
  const auditContext = createAuditContextFromHeaders(request);

  // Your business logic...

  // Log the event
  await audit.logEvent(auditContext, {
    action: 'resource.action',
    resource: 'resource_name',
    metadata: { additional: 'data' },
  });
}
```

### Step 5: Add Client-Side Logging

```typescript
import { useAudit } from '@/lib/audit/hooks';

function MyComponent() {
  const { logEvent } = useAudit();

  const handleAction = async () => {
    // Log user interaction
    await logEvent({
      action: 'ui.interaction',
      resource: 'component',
      metadata: { action: 'button_click' },
    });
  };
}
```

## 🚨 Troubleshooting

### Common Issues

1. **Audit Service Not Initialized**
   - Check environment variables
   - Verify Retraced credentials
   - Check network connectivity

2. **Events Not Appearing**
   - Verify event logging calls
   - Check Retraced dashboard
   - Review error logs

3. **Performance Issues**
   - Monitor audit service health
   - Check for high-volume events
   - Review caching configuration

### Debug Mode

```typescript
// Enable debug logging
process.env.AUDIT_DEBUG = 'true';
```

## 📚 API Reference

### Audit Service Methods

```typescript
// Log general events
audit.logEvent(context, eventData, metadata?)

// Log authentication events
audit.logAuth(context, action, success, metadata?)

// Log user management events
audit.logUser(context, action, targetUserId, targetUserName, metadata?)

// Log tenant management events
audit.logTenant(context, action, tenantId, tenantName, metadata?)

// Log file management events
audit.logFile(context, action, fileId, fileName, metadata?)

// Log billing events
audit.logBilling(context, action, subscriptionId?, metadata?)

// Log system events
audit.logSystem(context, action, metadata?)

// Log security events
audit.logSecurity(context, action, metadata?)

// Query audit events
audit.getTrail(resource, resourceId?, tenantId?, limit?, offset?)
audit.search(query)
```

### React Hooks

```typescript
// General audit hook
const { logEvent, logAuth, logUser, logTenant } = useAudit();

// Specialized hooks
const { logLogin, logLogout, logLoginFailed } = useAuthAudit();
const { logUserCreated, logUserUpdated, logUserDeleted } = useUserAudit();
const { logTenantCreated, logTenantUpdated } = useTenantAudit();
const { logSubscriptionCreated, logPaymentSuccessful } = useBillingAudit();

// Page tracking
usePageAudit('Page Name', { metadata: 'data' });

// Interaction tracking
const { logClick, logFormSubmit, logSearch } = useInteractionAudit();
```

## 🎉 Benefits

### For Developers

- **Easy Integration**: Simple APIs and React hooks
- **Type Safety**: Full TypeScript support
- **Automatic Logging**: Middleware handles common cases
- **Rich Metadata**: Detailed context for debugging

### For Administrators

- **Complete Visibility**: See all system activities
- **Security Monitoring**: Track suspicious activities
- **Compliance Reporting**: Generate audit reports
- **Performance Insights**: Monitor system usage patterns

### For Compliance

- **Audit Trail**: Complete record of all activities
- **Data Protection**: Sensitive data automatically redacted
- **Retention Management**: Configurable log retention
- **Export Capabilities**: Easy compliance reporting

## 🔮 Future Enhancements

- **Real-time Alerts**: Push notifications for critical events
- **Machine Learning**: Anomaly detection and pattern analysis
- **Advanced Analytics**: Predictive insights and trends
- **Integration APIs**: Connect with external monitoring tools
- **Custom Dashboards**: Configurable audit dashboards
- **Mobile App**: Native mobile audit monitoring

---

**Built with ❤️ for production-ready SaaS applications**
