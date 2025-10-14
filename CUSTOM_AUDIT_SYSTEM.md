# 🔍 Custom Robust Audit System

Full Saas Starter मा integrated custom audit system जुन Retraced जस्तै robust छ र completely free छ!

## 🎯 **Key Features**

### **✅ Retraced-like Functionality**

- 🔍 **Comprehensive Event Tracking** - 60+ predefined audit events
- 🎯 **Severity Levels** - Low, Medium, High, Critical
- 📊 **Categories** - Authentication, Authorization, Data Access, etc.
- 🏢 **Multi-tenant Support** - Tenant isolation and context
- 📱 **TypeScript Support** - Full type safety
- 🚀 **Easy Integration** - Simple setup and configuration

### **✅ Advanced Features**

- 📈 **Real-time Statistics** - Event counts, top actors, severity breakdown
- 🔍 **Advanced Search** - Filter by action, resource, actor, date range
- 🧹 **Automatic Cleanup** - Configurable retention policies
- 📊 **Performance Optimized** - Batch processing, indexing, caching
- 🔐 **Security Focused** - Automatic data redaction, sensitive field filtering

## 🏗️ **Architecture**

### **Three Provider Options:**

1. **`prisma`** (Default) - Uses Prisma ORM with your existing database
2. **`custom`** - Raw SQL with custom database operations
3. **`retraced`** - External Retraced service (paid)

### **Database Schema:**

```sql
CREATE TABLE audit_logs (
  id VARCHAR(36) PRIMARY KEY,
  action VARCHAR(255) NOT NULL,
  resource VARCHAR(255) NOT NULL,
  resource_id VARCHAR(255),
  actor_id VARCHAR(255) NOT NULL,
  actor_name VARCHAR(255) NOT NULL,
  actor_email VARCHAR(255),
  actor_role VARCHAR(255),
  target_id VARCHAR(255),
  target_name VARCHAR(255),
  target_type VARCHAR(255),
  metadata JSON,
  severity VARCHAR(50) NOT NULL,
  category VARCHAR(100) NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  session_id VARCHAR(255),
  tenant_id VARCHAR(255),
  project_id VARCHAR(255),
  organization_id VARCHAR(255),
  timestamp TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## 🚀 **Quick Setup**

### **1. Environment Configuration**

```env
# .env.local
AUDIT_PROVIDER="prisma"  # Use Prisma-based audit system
ENABLE_AUDIT_LOGGING=true
AUDIT_LOG_REQUESTS=true
AUDIT_LOG_ERRORS=true
AUDIT_LOG_INTERACTIONS=true
```

### **2. Database Migration**

```bash
# Generate Prisma client
npm run db:generate

# Push schema changes
npm run db:push

# Or create migration
npm run db:migrate
```

### **3. Usage in Code**

```typescript
import { audit, createAuditContextFromHeaders } from '@/lib/audit';

// In your API route
export async function POST(request: NextRequest) {
  const auditContext = createAuditContextFromHeaders(request);

  // Log user creation
  await audit.logUser(auditContext, 'user.created', 'user-123', 'John Doe', {
    email: 'john@example.com',
  });

  return NextResponse.json({ success: true });
}
```

## 📊 **Available Audit Events**

### **Authentication Events**

```typescript
await audit.logAuth(context, 'auth.login', true);
await audit.logAuth(context, 'auth.logout', true);
await audit.logAuth(context, 'auth.password_reset', true);
await audit.logAuth(context, 'auth.account_locked', false);
```

### **User Management Events**

```typescript
await audit.logUser(context, 'user.created', userId, userName);
await audit.logUser(context, 'user.updated', userId, userName);
await audit.logUser(context, 'user.deleted', userId, userName);
await audit.logUser(context, 'user.role_changed', userId, userName);
```

### **File Management Events**

```typescript
await audit.logFile(context, 'file.uploaded', fileId, fileName);
await audit.logFile(context, 'file.downloaded', fileId, fileName);
await audit.logFile(context, 'file.deleted', fileId, fileName);
await audit.logFile(context, 'file.shared', fileId, fileName);
```

### **System Events**

```typescript
await audit.logSystem(context, 'system.error', {
  error: 'Database connection failed',
});
await audit.logSystem(context, 'system.maintenance', { duration: '2 hours' });
await audit.logSecurity(context, 'security.breach_attempt', {
  ip: '192.168.1.1',
});
```

## 🔍 **Querying Audit Logs**

### **Get Audit Trail**

```typescript
// Get all events for a specific resource
const events = await audit.getTrail('user', 'user-123');

// Get events for a tenant
const tenantEvents = await audit.getTrail('user', undefined, 'tenant-456');

// With pagination
const paginatedEvents = await audit.getTrail(
  'user',
  'user-123',
  undefined,
  50,
  0
);
```

### **Search Events**

```typescript
const searchResults = await audit.search({
  action: 'user.created',
  resource: 'user',
  actorId: 'admin-123',
  tenantId: 'tenant-456',
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-01-31'),
  limit: 100,
  offset: 0,
});
```

### **Get Statistics**

```typescript
const stats = await audit.getStats('tenant-456', 30); // Last 30 days

console.log(stats);
// {
//   totalEvents: 1250,
//   eventsByAction: { 'user.created': 45, 'user.updated': 120, ... },
//   eventsBySeverity: { 'LOW': 800, 'MEDIUM': 300, 'HIGH': 100, 'CRITICAL': 50 },
//   eventsByCategory: { 'AUTHENTICATION': 200, 'AUTHORIZATION': 150, ... },
//   topActors: [{ actorId: 'admin-123', actorName: 'Admin User', count: 45 }, ...]
// }
```

## 🧹 **Maintenance**

### **Cleanup Old Logs**

```typescript
// Clean up logs older than 90 days
const deletedCount = await audit.cleanup(90);
console.log(`Deleted ${deletedCount} old audit logs`);
```

### **Automatic Cleanup (Cron Job)**

```typescript
// In your cron job or scheduled task
import { audit } from '@/lib/audit';

// Run daily cleanup
await audit.cleanup(90); // Keep 90 days of logs
```

## ⚙️ **Configuration Options**

### **Environment Variables**

```env
# Provider Selection
AUDIT_PROVIDER="prisma"  # 'prisma', 'custom', or 'retraced'

# Feature Flags
ENABLE_AUDIT_LOGGING=true
AUDIT_LOG_REQUESTS=true
AUDIT_LOG_RESPONSES=false
AUDIT_LOG_ERRORS=true
AUDIT_LOG_INTERACTIONS=true

# Performance Settings
AUDIT_BATCH_SIZE=100
AUDIT_FLUSH_INTERVAL=5000
AUDIT_MAX_RETRIES=3
AUDIT_RETRY_DELAY=1000

# Retention Settings
AUDIT_RETENTION_DAYS=365
AUDIT_CRITICAL_RETENTION_DAYS=2555
AUDIT_LOW_RETENTION_DAYS=90

# Development Settings
AUDIT_DEBUG=false
AUDIT_MOCK_MODE=false
AUDIT_LOG_TO_CONSOLE=false
```

## 🔐 **Security Features**

### **Automatic Data Redaction**

```typescript
// These fields are automatically redacted from logs
const sensitiveFields = [
  'password',
  'token',
  'secret',
  'key',
  'authorization',
  'apiKey',
  'privateKey',
  'accessToken',
  'refreshToken',
  'sessionId',
];

// Custom redaction patterns
const sensitivePatterns = [
  /password/i,
  /token/i,
  /secret/i,
  /key/i,
  /authorization/i,
  /api[_-]?key/i,
  /private[_-]?key/i,
  /access[_-]?token/i,
];
```

### **Tenant Isolation**

```typescript
// All audit logs are automatically isolated by tenant
const tenantEvents = await audit.getTrail('user', undefined, 'tenant-123');
// Only returns events for tenant-123
```

## 📈 **Performance Optimizations**

### **Batch Processing**

- Events are queued and processed in batches
- Configurable batch size and flush interval
- Reduces database load and improves performance

### **Database Indexing**

```sql
-- Optimized indexes for fast queries
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_resource ON audit_logs(resource);
CREATE INDEX idx_audit_actor_id ON audit_logs(actor_id);
CREATE INDEX idx_audit_tenant_id ON audit_logs(tenant_id);
CREATE INDEX idx_audit_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_audit_severity ON audit_logs(severity);
CREATE INDEX idx_audit_category ON audit_logs(category);
```

### **Caching**

- Response caching for frequently accessed data
- Configurable cache size and TTL
- Reduces database queries

## 🆚 **Comparison: Custom vs Retraced**

| Feature           | Custom System            | Retraced                |
| ----------------- | ------------------------ | ----------------------- |
| **Cost**          | ✅ Free                  | ❌ $29+/month           |
| **Setup**         | ✅ Simple                | ❌ Complex              |
| **Data Control**  | ✅ Full control          | ❌ External service     |
| **Customization** | ✅ Fully customizable    | ❌ Limited              |
| **Performance**   | ✅ Optimized for your DB | ⚠️ Network dependent    |
| **Compliance**    | ✅ Your infrastructure   | ⚠️ Third-party          |
| **Scalability**   | ✅ Scales with your DB   | ✅ Managed service      |
| **Support**       | ✅ Self-hosted           | ✅ Professional support |

## 🚀 **Migration from Retraced**

यदि तपाईं Retraced use गरिरहनुभएको छ भने, easy migration छ:

### **1. Update Environment**

```env
# Change from Retraced to Prisma
AUDIT_PROVIDER="prisma"  # Instead of "retraced"
```

### **2. Code Remains Same**

```typescript
// No code changes needed!
import { audit } from '@/lib/audit';

// Same API, different backend
await audit.logUser(context, 'user.created', userId, userName);
```

### **3. Data Migration (Optional)**

```typescript
// Export from Retraced and import to your database
// (Migration script can be provided if needed)
```

## 📚 **API Reference**

### **Core Functions**

```typescript
// Log events
audit.logEvent(context, eventData, metadata);
audit.log(
  context,
  action,
  success,
  category,
  resourceId,
  resourceName,
  metadata
);

// Specific event types
audit.logAuth(context, action, success, metadata);
audit.logUser(context, action, targetUserId, targetUserName, metadata);
audit.logTenant(context, action, tenantId, tenantName, metadata);
audit.logFile(context, action, fileId, fileName, metadata);
audit.logBilling(context, action, subscriptionId, metadata);
audit.logSystem(context, action, metadata);
audit.logSecurity(context, action, metadata);

// Query functions
audit.getTrail(resource, resourceId, tenantId, limit, offset);
audit.search(query);
audit.getStats(tenantId, days);
audit.cleanup(retentionDays);
```

## 🎉 **Benefits**

### **✅ Cost Savings**

- **$0/month** vs $29+/month for Retraced
- **No external API calls** = faster performance
- **No data transfer costs**

### **✅ Better Control**

- **Full data ownership** - your database, your rules
- **Custom retention policies** - keep data as long as needed
- **Custom reporting** - build your own dashboards
- **GDPR compliance** - data stays in your infrastructure

### **✅ Performance**

- **Faster queries** - no network latency
- **Better indexing** - optimized for your use case
- **Batch processing** - efficient data handling
- **Caching** - reduced database load

### **✅ Flexibility**

- **Custom fields** - add any metadata you need
- **Custom events** - define your own event types
- **Custom dashboards** - build exactly what you need
- **Easy integration** - works with any frontend framework

---

**🎯 Result:** तपाईंको Full Saas Starter अब Retraced जस्तै robust audit system छ, तर completely free र तपाईंको control मा! 🚀
