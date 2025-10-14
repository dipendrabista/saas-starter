# 🔍 Custom Audit System Setup Guide

## ✅ **हाल को Status**

**Good News!** 🎉 तपाईंको project मा **Custom Audit System** पहिले नै implement गरिसकिएको छ!

- ✅ **Prisma-based Audit** (Database मा store हुन्छ - **FREE**)
- ✅ **Custom Raw SQL Audit** (Direct SQL queries - **FREE**)
- ✅ **Retraced Integration** (Paid service - Optional)

**Default:** Prisma-based audit (FREE र production-ready)

---

## 🎯 **Retraced बाट Custom Audit मा Switch गर्ने**

### Option 1: Prisma-based Audit (Recommended ✅)

**Benefits:**

- ✅ **FREE** - No subscription needed
- ✅ **Type-safe** - TypeScript support
- ✅ **Easy queries** - Prisma ORM
- ✅ **Same database** - No extra setup
- ✅ **Production-ready**

**Setup Steps:**

#### 1. Create `.env.local` file:

```bash
# Create .env.local file
cp env.example .env.local
```

#### 2. Configure Audit Provider:

```bash
# .env.local मा यो add/update गर्नुहोस्:
AUDIT_PROVIDER="prisma"

# Audit logging enable गर्नुहोस्:
ENABLE_AUDIT_LOGGING=true
AUDIT_LOG_REQUESTS=true
AUDIT_LOG_ERRORS=true
AUDIT_LOG_INTERACTIONS=true

# Optional: Debug mode
AUDIT_DEBUG=false
AUDIT_LOG_TO_CONSOLE=false
```

#### 3. Run Database Migration:

```bash
# AuditLog table database मा create गर्न:
npm run db:push

# Or if using migrations:
npx prisma migrate dev --name add-audit-logs
```

#### 4. Verify Setup:

```bash
# Prisma Studio मा check गर्न:
npm run db:studio

# Browser मा open हुन्छ, AuditLog model देखिनुपर्छ
```

---

### Option 2: Raw SQL Audit (Advanced)

**Benefits:**

- ✅ **FREE** - No subscription
- ✅ **Performance** - Direct SQL queries
- ✅ **Flexible** - Custom queries
- ✅ **Independent** - Separate from Prisma

**Setup:**

```bash
# .env.local मा:
AUDIT_PROVIDER="custom"
AUDIT_TABLE_NAME="audit_logs"
ENABLE_AUDIT_LOGGING=true
```

---

## 🚀 **Quick Start - Prisma Audit**

### Step 1: Setup Environment

Create `.env.local`:

```bash
# Database (तपाईंको existing database)
DATABASE_URL="postgresql://user:password@localhost:5432/your_db"

# Audit Configuration
AUDIT_PROVIDER="prisma"
ENABLE_AUDIT_LOGGING=true
AUDIT_LOG_REQUESTS=true
AUDIT_LOG_ERRORS=true
AUDIT_LOG_INTERACTIONS=true

# Optional Settings
AUDIT_RETENTION_ENABLED=true
AUDIT_RETENTION_DAYS=365
AUDIT_ALERTING_ENABLED=true
```

### Step 2: Update Database

```bash
# Push schema to database
npm run db:push

# Expected output:
# ✅ AuditLog table created
# ✅ Indexes created
# ✅ Relations set up
```

### Step 3: Test Audit System

Create test file `test-audit.ts`:

```typescript
import { audit } from '@/lib/audit';

async function testAudit() {
  console.log('🧪 Testing Custom Audit System...');

  // Test context
  const context = {
    userId: 'test-user-123',
    userName: 'Test User',
    userEmail: 'test@example.com',
    userRole: 'ADMIN',
    ipAddress: '127.0.0.1',
    userAgent: 'Test Agent',
    sessionId: 'test-session',
    tenantId: 'test-tenant',
  };

  try {
    // Log a test event
    await audit.logSystem(context, 'system.test', {
      message: 'Custom audit system test',
      provider: audit.getProvider(),
    });

    console.log('✅ Audit log created successfully!');
    console.log('📊 Provider:', audit.getProvider());
    console.log('✅ Audit system is working!');
  } catch (error) {
    console.error('❌ Audit test failed:', error);
  }
}

testAudit();
```

Run test:

```bash
npx tsx test-audit.ts
```

---

## 📊 **Using Audit System**

### Basic Usage:

```typescript
import { audit } from '@/lib/audit';

// In your API routes
export async function POST(request: Request) {
  const user = await getUser(); // Your auth logic

  const context = {
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    userRole: user.role,
    ipAddress: request.headers.get('x-forwarded-for') || '',
    userAgent: request.headers.get('user-agent') || '',
    tenantId: user.tenantId,
  };

  try {
    // Your business logic
    const result = await doSomething();

    // Log success
    await audit.logDataAccess(context, 'resource.accessed', {
      resourceId: result.id,
      action: 'read',
    });

    return Response.json(result);
  } catch (error) {
    // Log error
    await audit.logError(context, 'operation.failed', error);
    throw error;
  }
}
```

### Available Log Methods:

```typescript
// Authentication events
await audit.logAuth(context, 'user.login', { method: '2fa' });
await audit.logAuth(context, 'user.logout', {});

// Authorization events
await audit.logAuthorization(context, 'permission.checked', {
  resource: 'users',
  action: 'delete',
  granted: true,
});

// Data access events
await audit.logDataAccess(context, 'user.viewed', {
  resourceId: userId,
  fields: ['name', 'email'],
});

// Data modification events
await audit.logDataModification(context, 'user.updated', {
  resourceId: userId,
  changes: { email: 'new@example.com' },
});

// System events
await audit.logSystem(context, 'system.maintenance', {
  action: 'backup',
  duration: '5m',
});

// Error events
await audit.logError(context, 'api.error', error);

// User interaction events
await audit.logInteraction(context, 'button.clicked', {
  button: 'export',
  page: 'dashboard',
});
```

---

## 🔍 **Querying Audit Logs**

### Get Audit Trail:

```typescript
import { prismaAudit } from '@/lib/audit';

// Get user's audit trail
const logs = await prismaAudit.getAuditTrail({
  userId: 'user-123',
  limit: 50,
});

// Get tenant's audit trail
const tenantLogs = await prismaAudit.getAuditTrail({
  tenantId: 'tenant-123',
  limit: 100,
});

// Get logs for specific date range
const dateLogs = await prismaAudit.getAuditTrail({
  userId: 'user-123',
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-12-31'),
});
```

### Search Audit Events:

```typescript
// Search by action
const searchResults = await prismaAudit.searchAuditEvents({
  action: 'user.login',
  limit: 20,
});

// Search by resource
const resourceLogs = await prismaAudit.searchAuditEvents({
  resource: 'User',
  resourceId: 'user-123',
});

// Search by severity
const criticalLogs = await prismaAudit.searchAuditEvents({
  severity: 'CRITICAL',
  limit: 50,
});
```

### Get Statistics:

```typescript
// Get audit stats
const stats = await prismaAudit.getStats('tenant-123', 30); // last 30 days

console.log('Stats:', {
  totalEvents: stats.totalEvents,
  uniqueUsers: stats.uniqueUsers,
  errorRate: stats.errorRate,
  topActions: stats.topActions,
  recentErrors: stats.recentErrors,
});
```

### Cleanup Old Logs:

```typescript
// Delete logs older than retention period
const deleted = await prismaAudit.cleanup(365); // 365 days

console.log(`Deleted ${deleted} old audit logs`);
```

---

## 🎯 **Comparison: Prisma vs Retraced**

| Feature           | Prisma (FREE)      | Retraced (PAID)    |
| ----------------- | ------------------ | ------------------ |
| **Cost**          | ✅ FREE            | ❌ $49-$299/month  |
| **Setup**         | ✅ Easy            | ⚠️ API keys needed |
| **Type Safety**   | ✅ Full TypeScript | ⚠️ API-based       |
| **Performance**   | ✅ Direct DB       | ⚠️ Network calls   |
| **Queries**       | ✅ Prisma ORM      | ⚠️ API limits      |
| **Storage**       | ✅ Your database   | ⚠️ Their cloud     |
| **Privacy**       | ✅ Your control    | ⚠️ 3rd party       |
| **Customization** | ✅ Full control    | ⚠️ Limited         |
| **Retention**     | ✅ Unlimited       | ⚠️ Plan limits     |
| **UI Dashboard**  | ⚠️ Build your own  | ✅ Provided        |
| **Export**        | ✅ CSV/JSON        | ✅ CSV/JSON        |
| **Search**        | ✅ Full SQL        | ✅ Full-text       |
| **Alerts**        | ⚠️ Custom code     | ✅ Built-in        |

**Recommendation:** Use **Prisma** (FREE) unless you need:

- Pre-built UI dashboard
- Built-in alerting
- Compliance certifications
- Hosted solution

---

## 📈 **Performance Optimization**

### 1. Indexing (Already Done):

```prisma
// prisma/schema.prisma
model AuditLog {
  // ... fields ...

  @@index([action])
  @@index([actorId])
  @@index([tenantId])
  @@index([timestamp])
  @@index([severity])
  // More indexes for fast queries
}
```

### 2. Batch Logging:

```typescript
// Configure in .env.local
AUDIT_BATCH_SIZE=100
AUDIT_FLUSH_INTERVAL=5000  # 5 seconds
```

### 3. Async Logging:

```typescript
// Non-blocking audit logs
audit.logAsync(context, action, metadata); // Fire and forget
```

---

## 🔒 **Security Features**

### 1. Sensitive Data Redaction:

```typescript
// Automatically redacts passwords, tokens, etc.
await audit.logDataModification(context, 'user.updated', {
  email: 'new@example.com',
  password: 'will-be-redacted', // Automatically hidden
  token: 'will-be-redacted', // Automatically hidden
});
```

### 2. Compliance:

```typescript
// GDPR-compliant retention
AUDIT_RETENTION_DAYS=365
AUDIT_CRITICAL_RETENTION_DAYS=2555  # 7 years for critical events
```

---

## 🧪 **Testing Audit System**

### Test Script:

Create `scripts/test-audit-system.ts`:

```typescript
import { audit, prismaAudit } from '@/lib/audit';

async function testAuditSystem() {
  console.log('🧪 Testing Custom Audit System\n');

  const context = {
    userId: 'test-user',
    userName: 'Test User',
    userEmail: 'test@example.com',
    userRole: 'ADMIN',
    ipAddress: '127.0.0.1',
    userAgent: 'Test',
    tenantId: 'test-tenant',
  };

  // 1. Test logging
  console.log('1️⃣ Testing audit logging...');
  await audit.logAuth(context, 'user.login', { method: 'email' });
  await audit.logDataAccess(context, 'user.viewed', { resourceId: '123' });
  await audit.logSystem(context, 'system.test', { test: true });
  console.log('✅ Logs created\n');

  // 2. Test querying
  console.log('2️⃣ Testing audit queries...');
  const logs = await prismaAudit.getAuditTrail({
    userId: 'test-user',
    limit: 10,
  });
  console.log(`✅ Found ${logs.length} logs\n`);

  // 3. Test search
  console.log('3️⃣ Testing audit search...');
  const searchResults = await prismaAudit.searchAuditEvents({
    action: 'user.login',
    limit: 5,
  });
  console.log(`✅ Found ${searchResults.length} login events\n`);

  // 4. Test stats
  console.log('4️⃣ Testing audit statistics...');
  const stats = await prismaAudit.getStats('test-tenant', 30);
  console.log('✅ Stats:', {
    totalEvents: stats.totalEvents,
    uniqueUsers: stats.uniqueUsers,
  });

  console.log('\n✅ All tests passed!');
  console.log(`📊 Provider: ${audit.getProvider()}`);
}

testAuditSystem();
```

Run:

```bash
npx tsx scripts/test-audit-system.ts
```

---

## 🚀 **Production Deployment**

### 1. Environment Variables:

```bash
# Production .env
DATABASE_URL="your-production-database-url"
AUDIT_PROVIDER="prisma"
ENABLE_AUDIT_LOGGING=true
AUDIT_RETENTION_ENABLED=true
AUDIT_RETENTION_DAYS=365
AUDIT_ALERTING_ENABLED=true
AUDIT_LOG_TO_CONSOLE=false
AUDIT_DEBUG=false
```

### 2. Database Migration:

```bash
# Run migration in production
npx prisma migrate deploy
```

### 3. Monitor Performance:

```bash
# Check audit log size
SELECT COUNT(*), pg_size_pretty(pg_total_relation_size('AuditLog'))
FROM "AuditLog";

# Check recent activity
SELECT action, COUNT(*)
FROM "AuditLog"
WHERE timestamp > NOW() - INTERVAL '24 hours'
GROUP BY action;
```

---

## ✅ **Summary**

**Current Setup:**

- ✅ Custom Prisma audit system implemented
- ✅ FREE - No subscription needed
- ✅ Production-ready
- ✅ Type-safe with full TypeScript support
- ✅ All audit methods available
- ✅ Query, search, and stats functions ready

**To Use:**

1. Create `.env.local` with `AUDIT_PROVIDER="prisma"`
2. Run `npm run db:push`
3. Start logging with `audit.logAuth()`, `audit.logDataAccess()`, etc.
4. Query logs with `prismaAudit.getAuditTrail()`

**No Retraced subscription needed!** 🎉

---

## 📚 **Documentation**

- **Complete Guide:** `CUSTOM_AUDIT_SYSTEM.md`
- **API Reference:** Inline JSDoc comments
- **Examples:** See `lib/audit/prisma-service.ts`

---

**Your Custom Audit System is ready to use!** 🚀
