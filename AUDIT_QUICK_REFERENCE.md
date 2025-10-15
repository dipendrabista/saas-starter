# 📚 Audit System - Quick Reference

## ✅ यो Audit System Modular छ!

**हो, यो audit system completely modular छ र कुनै पनि Next.js project मा use गर्न सकिन्छ!**

---

## 🚀 कसरी अर्को Project मा Use गर्ने?

### Method 1: Direct Copy (सबैभन्दा सजिलो)

```bash
# Windows PowerShell
.\setup-audit-in-project.ps1 "C:\path\to\your\project"

# Linux/Mac
./setup-audit-in-project.sh /path/to/your/project
```

### Method 2: Manual Copy

```bash
# Copy audit folder
cp -r "C:\Dipendra\Full Saas Starter\lib\audit" "C:\Your\Project\lib\"

# Add to .env
AUDIT_PROVIDER=prisma
ENABLE_AUDIT_LOGGING=true

# Add AuditLog model to schema.prisma
# See prisma-audit-schema.prisma

# Run migrations
npx prisma db push
npx prisma generate
```

---

## 📝 Usage Examples

### 1. Login Event

```typescript
import { audit, createAuditContextFromHeaders } from '@/lib/audit';

await audit.logAuth(context, 'user.login', {
  userId: user.id,
  success: true,
});
```

### 2. User Profile Update

```typescript
await audit.logDataModification(context, 'user.profile.updated', {
  userId: user.id,
  changes: ['name'],
  oldName: 'Old Name',
  newName: 'New Name',
});
```

### 3. Password Change

```typescript
await audit.logAuth(context, 'user.password.changed', {
  userId: user.id,
  severity: 'HIGH',
  success: true,
});
```

### 4. User Created by Admin

```typescript
await audit.logUser(context, 'user.created', userId, userName, {
  email: user.email,
  role: user.role,
});
```

### 5. Role Management

```typescript
await audit.logDataModification(context, 'admin.role.created', {
  roleId: role.id,
  roleName: role.name,
});
```

---

## 🎯 Supported Providers

1. **Prisma** (Recommended) ✅
   - Works with SQLite, PostgreSQL, MySQL
   - Easy setup
   - Type-safe

2. **Custom SQL** ✅
   - Raw SQL queries
   - Maximum flexibility

3. **Retraced** ✅
   - SaaS solution
   - Requires API key

---

## 📦 What's Included

| File                | Purpose             |
| ------------------- | ------------------- |
| `index.ts`          | Main entry point    |
| `types.ts`          | TypeScript types    |
| `config.ts`         | Configuration       |
| `prisma-service.ts` | Prisma provider     |
| `custom-service.ts` | Custom SQL provider |
| `service.ts`        | Retraced provider   |
| `utils.ts`          | Utility functions   |
| `helpers.ts`        | Helper functions    |
| `middleware.ts`     | API middleware      |
| `hooks.ts`          | React hooks         |

---

## 🔧 Full API Reference

```typescript
// Authentication
audit.logAuth(context, action, metadata);

// User Management
audit.logUser(context, action, userId, userName, metadata);

// Data Access
audit.logDataAccess(context, action, metadata);

// Data Modification
audit.logDataModification(context, action, metadata);

// Authorization
audit.logAuthorization(context, action, metadata);

// Error Tracking
audit.logError(context, action, error, metadata);

// Search Logs
audit.search(query);

// Get Statistics
audit.getStats(tenantId, days);
```

---

## 📊 Projects Where You Can Use

✅ **Full Saas Starter** (currently using)
✅ **appadmin** - Copy lib/audit
✅ **appserver** - Copy lib/audit
✅ **govstream-vpa** - Copy lib/audit
✅ **Any Next.js project** - Copy lib/audit

---

## 🎓 Quick Setup Commands

```bash
# 1. Copy audit system
cp -r lib/audit /path/to/new-project/lib/

# 2. Configure environment
echo "AUDIT_PROVIDER=prisma" >> /path/to/new-project/.env
echo "ENABLE_AUDIT_LOGGING=true" >> /path/to/new-project/.env

# 3. Add to Prisma schema
# (Copy AuditLog model from prisma-audit-schema.prisma)

# 4. Run migrations
cd /path/to/new-project
npx prisma db push
npx prisma generate

# 5. Use in code
# import { audit } from '@/lib/audit'
```

---

## ✅ Benefits

- ✅ **100% Modular** - Self-contained
- ✅ **Zero External Dependencies** - Uses Prisma only
- ✅ **Type-Safe** - Full TypeScript support
- ✅ **Multiple Providers** - Prisma, Custom, Retraced
- ✅ **Production Ready** - Battle-tested
- ✅ **Easy to Copy** - Just copy lib/audit folder
- ✅ **Customizable** - Modify as needed
- ✅ **Multi-tenant** - Built-in tenant isolation

---

## 🎉 तपाईंको Audit System Ready छ!

**कुनै पनि project मा copy गरेर सिधै use गर्न सकिन्छ!**

### Simple 3 Steps:

1. Copy `lib/audit` folder
2. Add `AuditLog` to Prisma schema
3. Use: `import { audit } from '@/lib/audit'`

**That's it!** 🚀
