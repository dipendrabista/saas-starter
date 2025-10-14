# 🗄️ Audit Storage - Complete Guide

## ✅ **हाल को Status**

**Yes!** 🎉 सबै audit events **एउटै table (`AuditLog`)** मा store हुन्छन्!

---

## 📊 **Single Table Design (Best Practice)**

### Why Single Table?

✅ **Advantages:**

- **Simple queries** - एउटै table मा सबै data
- **Easy filtering** - Category र action ले filter
- **Fast joins** - No complex relationships
- **Scalable** - Millions of records supported
- **Efficient indexes** - Optimized for queries

❌ **NOT** Separate tables for each event type:

- ~~`LoginAudit`~~ ❌
- ~~`DataAccessAudit`~~ ❌
- ~~`ErrorAudit`~~ ❌

✅ **Instead:** Single `AuditLog` table with categories

---

## 🗂️ **AuditLog Table Structure**

### Complete Schema:

```prisma
model AuditLog {
  id             String   @id @default(cuid())

  // 1️⃣ EVENT INFORMATION
  action         String   // e.g., "user.login", "user.created", "file.deleted"
  resource       String   // e.g., "User", "File", "Subscription"
  resourceId     String?  // ID of affected resource

  // 2️⃣ ACTOR (Who did it?)
  actorId        String   // User ID
  actorName      String   // User name
  actorEmail     String?  // User email
  actorRole      String?  // User role (ADMIN, USER, etc.)

  // 3️⃣ TARGET (What was affected?)
  targetId       String?  // Target resource ID
  targetName     String?  // Target resource name
  targetType     String?  // Target resource type

  // 4️⃣ METADATA (Additional info)
  metadata       Json?    // Flexible JSON for event-specific data
  severity       String   @default("LOW")  // LOW, MEDIUM, HIGH, CRITICAL
  category       String   @default("DATA_ACCESS")

  // 5️⃣ REQUEST INFO
  ipAddress      String?
  userAgent      String?
  sessionId      String?

  // 6️⃣ MULTI-TENANCY
  tenantId       String?
  projectId      String?
  organizationId String?

  // 7️⃣ TIMESTAMPS
  timestamp      DateTime @default(now())
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  // 8️⃣ RELATIONSHIPS
  actor          User     @relation("AuditActor", fields: [actorId], references: [id])
  tenant         Tenant?  @relation(fields: [tenantId], references: [id])

  // 9️⃣ INDEXES (for fast queries)
  @@index([action])
  @@index([resource])
  @@index([actorId])
  @@index([tenantId])
  @@index([timestamp])
  @@index([severity])
  @@index([category])
  @@index([resourceId])
  @@index([targetId])
}
```

---

## 📝 **Event Categories**

All events categorized in single table:

### 1️⃣ **AUTHENTICATION** Events

```typescript
// Login
{
  action: "user.login",
  category: "AUTHENTICATION",
  severity: "LOW",
  resource: "User",
  metadata: { method: "email", success: true }
}

// Logout
{
  action: "user.logout",
  category: "AUTHENTICATION",
  severity: "LOW",
  resource: "User"
}

// Failed Login
{
  action: "user.login_failed",
  category: "AUTHENTICATION",
  severity: "MEDIUM",
  resource: "User",
  metadata: { reason: "invalid_password", attempts: 3 }
}

// Password Reset
{
  action: "user.password_reset",
  category: "AUTHENTICATION",
  severity: "MEDIUM",
  resource: "User"
}
```

### 2️⃣ **AUTHORIZATION** Events

```typescript
// Permission Check
{
  action: "permission.checked",
  category: "AUTHORIZATION",
  severity: "LOW",
  resource: "Permission",
  metadata: { permission: "users.delete", granted: false }
}

// Access Denied
{
  action: "access.denied",
  category: "AUTHORIZATION",
  severity: "MEDIUM",
  resource: "Resource",
  metadata: { requiredRole: "ADMIN", userRole: "USER" }
}

// Role Changed
{
  action: "user.role_changed",
  category: "AUTHORIZATION",
  severity: "HIGH",
  resource: "User",
  targetId: "user-123",
  metadata: { oldRole: "USER", newRole: "ADMIN" }
}
```

### 3️⃣ **DATA_ACCESS** Events

```typescript
// View User
{
  action: "user.viewed",
  category: "DATA_ACCESS",
  severity: "LOW",
  resource: "User",
  resourceId: "user-123",
  metadata: { fields: ["name", "email"] }
}

// Export Data
{
  action: "data.exported",
  category: "DATA_ACCESS",
  severity: "MEDIUM",
  resource: "User",
  metadata: { format: "CSV", count: 100 }
}

// Search
{
  action: "data.searched",
  category: "DATA_ACCESS",
  severity: "LOW",
  resource: "User",
  metadata: { query: "john@example.com", results: 5 }
}
```

### 4️⃣ **DATA_MODIFICATION** Events

```typescript
// Create User
{
  action: "user.created",
  category: "DATA_MODIFICATION",
  severity: "MEDIUM",
  resource: "User",
  resourceId: "user-123",
  metadata: { name: "John Doe", email: "john@example.com" }
}

// Update User
{
  action: "user.updated",
  category: "DATA_MODIFICATION",
  severity: "MEDIUM",
  resource: "User",
  resourceId: "user-123",
  metadata: {
    changes: { email: "newemail@example.com" },
    previousValues: { email: "oldemail@example.com" }
  }
}

// Delete User
{
  action: "user.deleted",
  category: "DATA_MODIFICATION",
  severity: "HIGH",
  resource: "User",
  resourceId: "user-123",
  metadata: { name: "John Doe", reason: "account_closure" }
}

// Bulk Delete
{
  action: "users.bulk_deleted",
  category: "DATA_MODIFICATION",
  severity: "CRITICAL",
  resource: "User",
  metadata: { count: 50, userIds: ["user-1", "user-2", "..."] }
}
```

### 5️⃣ **SYSTEM_ADMINISTRATION** Events

```typescript
// System Settings Changed
{
  action: "settings.updated",
  category: "SYSTEM_ADMINISTRATION",
  severity: "HIGH",
  resource: "Settings",
  metadata: { key: "max_users", oldValue: "100", newValue: "200" }
}

// Database Backup
{
  action: "database.backup",
  category: "SYSTEM_ADMINISTRATION",
  severity: "MEDIUM",
  resource: "Database",
  metadata: { size: "1.2GB", duration: "5m" }
}

// Maintenance Mode
{
  action: "system.maintenance_mode",
  category: "SYSTEM_ADMINISTRATION",
  severity: "HIGH",
  resource: "System",
  metadata: { enabled: true, reason: "deployment" }
}
```

### 6️⃣ **ERROR** Events

```typescript
// API Error
{
  action: "api.error",
  category: "ERROR",
  severity: "MEDIUM",
  resource: "API",
  metadata: {
    endpoint: "/api/users",
    statusCode: 500,
    error: "Database connection failed"
  }
}

// Payment Failed
{
  action: "payment.failed",
  category: "ERROR",
  severity: "HIGH",
  resource: "Payment",
  metadata: { amount: 99.99, reason: "insufficient_funds" }
}
```

### 7️⃣ **USER_INTERACTION** Events

```typescript
// Button Click
{
  action: "button.clicked",
  category: "USER_INTERACTION",
  severity: "LOW",
  resource: "UI",
  metadata: { button: "export", page: "dashboard" }
}

// Page View
{
  action: "page.viewed",
  category: "USER_INTERACTION",
  severity: "LOW",
  resource: "UI",
  metadata: { page: "/dashboard", duration: "5m" }
}
```

---

## 🔍 **Querying Examples**

### 1. Get All Login Events

```typescript
const loginEvents = await prisma.auditLog.findMany({
  where: {
    action: 'user.login',
    category: 'AUTHENTICATION',
  },
  orderBy: { timestamp: 'desc' },
  take: 100,
});
```

### 2. Get User's Activity

```typescript
const userActivity = await prisma.auditLog.findMany({
  where: {
    actorId: 'user-123',
  },
  orderBy: { timestamp: 'desc' },
  include: {
    actor: true,
    tenant: true,
  },
});
```

### 3. Get Critical Events

```typescript
const criticalEvents = await prisma.auditLog.findMany({
  where: {
    severity: 'CRITICAL',
    timestamp: {
      gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
    },
  },
  orderBy: { timestamp: 'desc' },
});
```

### 4. Get Data Modifications

```typescript
const modifications = await prisma.auditLog.findMany({
  where: {
    category: 'DATA_MODIFICATION',
    resource: 'User',
  },
  orderBy: { timestamp: 'desc' },
});
```

### 5. Get Failed Login Attempts

```typescript
const failedLogins = await prisma.auditLog.findMany({
  where: {
    action: 'user.login_failed',
    timestamp: {
      gte: new Date(Date.now() - 60 * 60 * 1000), // Last hour
    },
  },
  orderBy: { timestamp: 'desc' },
});
```

### 6. Get Tenant Activity

```typescript
const tenantActivity = await prisma.auditLog.findMany({
  where: {
    tenantId: 'tenant-123',
  },
  orderBy: { timestamp: 'desc' },
  take: 100,
});
```

### 7. Get Resource History

```typescript
const resourceHistory = await prisma.auditLog.findMany({
  where: {
    resource: 'User',
    resourceId: 'user-123',
  },
  orderBy: { timestamp: 'asc' }, // Chronological order
});
```

### 8. Search by Metadata

```typescript
const exportEvents = await prisma.auditLog.findMany({
  where: {
    action: { contains: 'export' },
    metadata: {
      path: ['format'],
      equals: 'CSV',
    },
  },
});
```

---

## 📊 **Statistics Queries**

### 1. Events by Category

```sql
SELECT category, COUNT(*) as count
FROM "AuditLog"
WHERE timestamp > NOW() - INTERVAL '30 days'
GROUP BY category
ORDER BY count DESC;
```

### 2. Most Active Users

```sql
SELECT actorId, actorName, COUNT(*) as actions
FROM "AuditLog"
WHERE timestamp > NOW() - INTERVAL '7 days'
GROUP BY actorId, actorName
ORDER BY actions DESC
LIMIT 10;
```

### 3. Failed Operations

```sql
SELECT action, COUNT(*) as failures
FROM "AuditLog"
WHERE severity IN ('HIGH', 'CRITICAL')
  AND timestamp > NOW() - INTERVAL '24 hours'
GROUP BY action
ORDER BY failures DESC;
```

### 4. Tenant Activity

```sql
SELECT tenantId, COUNT(*) as events,
       COUNT(DISTINCT actorId) as unique_users
FROM "AuditLog"
WHERE timestamp > NOW() - INTERVAL '30 days'
GROUP BY tenantId
ORDER BY events DESC;
```

---

## 🎯 **Storage Optimization**

### 1. Partitioning (for large scale)

```sql
-- Monthly partitions
CREATE TABLE audit_log_2024_01 PARTITION OF audit_log
FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

CREATE TABLE audit_log_2024_02 PARTITION OF audit_log
FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');
```

### 2. Retention Policy

```typescript
// Delete logs older than retention period
async function cleanupOldLogs() {
  const retentionDays = 365;

  const deleted = await prisma.auditLog.deleteMany({
    where: {
      timestamp: {
        lt: new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000),
      },
      severity: { not: 'CRITICAL' }, // Keep critical logs longer
    },
  });

  return deleted.count;
}
```

### 3. Archive Old Data

```typescript
// Archive to separate table or export to S3
async function archiveOldLogs() {
  const archiveDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);

  // Export to CSV or S3
  const oldLogs = await prisma.auditLog.findMany({
    where: {
      timestamp: { lt: archiveDate },
    },
  });

  // Save to archive storage
  await saveToArchive(oldLogs);

  // Delete from main table
  await prisma.auditLog.deleteMany({
    where: {
      timestamp: { lt: archiveDate },
    },
  });
}
```

---

## 📈 **Performance Tips**

### 1. Use Indexes Effectively

```typescript
// Queries automatically use indexes
const events = await prisma.auditLog.findMany({
  where: {
    actorId: 'user-123', // Uses actorId index
    timestamp: { gte: date }, // Uses timestamp index
    category: 'AUTHENTICATION', // Uses category index
  },
});
```

### 2. Limit Results

```typescript
// Always use take/limit for large datasets
const events = await prisma.auditLog.findMany({
  where: { tenantId: 'tenant-123' },
  orderBy: { timestamp: 'desc' },
  take: 50, // Limit results
});
```

### 3. Cursor-based Pagination

```typescript
// For large datasets
const events = await prisma.auditLog.findMany({
  where: { tenantId: 'tenant-123' },
  orderBy: { timestamp: 'desc' },
  take: 50,
  cursor: lastEvent ? { id: lastEvent.id } : undefined,
  skip: lastEvent ? 1 : 0,
});
```

### 4. Aggregate Queries

```typescript
// Use aggregations for stats
const stats = await prisma.auditLog.groupBy({
  by: ['category'],
  where: {
    timestamp: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
  },
  _count: true,
});
```

---

## 🔒 **Security Best Practices**

### 1. Sensitive Data Redaction

```typescript
// Automatically redacts in metadata
const metadata = {
  email: 'user@example.com',
  password: 'hidden', // Automatically redacted
  token: 'hidden', // Automatically redacted
  name: 'John Doe', // Not sensitive, kept
};
```

### 2. Tenant Isolation

```typescript
// Always filter by tenantId in multi-tenant apps
const logs = await prisma.auditLog.findMany({
  where: {
    tenantId: user.tenantId, // Enforce tenant isolation
  },
});
```

### 3. Access Control

```typescript
// Only admins can view audit logs
if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
  throw new Error('Unauthorized to view audit logs');
}
```

---

## ✅ **Summary**

**Current Setup:**

- ✅ **Single `AuditLog` table** stores all events
- ✅ **7 categories** (Authentication, Authorization, Data Access, etc.)
- ✅ **Flexible metadata** (JSON) for event-specific data
- ✅ **9 indexes** for fast queries
- ✅ **Multi-tenancy** support
- ✅ **Relationships** to User and Tenant
- ✅ **Timestamps** for auditing

**Storage:**

- All events → Single table
- Category-based filtering
- JSON metadata for flexibility
- Indexed for performance
- Scalable to millions of records

**Querying:**

- By action, category, severity
- By user, tenant, resource
- Time-based filtering
- Metadata search
- Statistics and aggregations

**No separate tables needed!** Single table is best practice for audit logs. 🎯

---

**Documentation:**

- `AUDIT_SETUP_CUSTOM.md` - Setup guide
- `CUSTOM_AUDIT_SYSTEM.md` - Complete documentation
- `AUDIT_STORAGE_GUIDE.md` - This file

**Your audit system is production-ready!** 🚀
