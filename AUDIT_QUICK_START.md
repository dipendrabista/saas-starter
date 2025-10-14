# 🚀 Audit System - Quick Start

## ⚡ **3-Step Setup**

### Step 1: Create `.env.local`

```bash
# Create file in project root
touch .env.local

# Add these lines (minimum required):
DATABASE_URL="postgresql://postgres:password@localhost:5432/your_db"
AUDIT_PROVIDER="prisma"
ENABLE_AUDIT_LOGGING=true
```

### Step 2: Run Database Migration

```bash
npm run db:push
```

**Expected Output:**
```
✅ Schema synchronized
✅ AuditLog table created
✅ Indexes added
```

### Step 3: Test Audit System

```bash
npx tsx scripts/setup-audit-complete.ts
```

**Expected Output:**
```
✅ Database connected
✅ AuditLog table exists with 0 records
✅ Test logs created
✅ Queries working
✅ Audit system ready
```

---

## ✅ **Verification**

### Check in Prisma Studio:
```bash
npm run db:studio
```
- Open browser at `http://localhost:5555`
- Go to `AuditLog` model
- Should see test records

### Check in Dashboard:
```bash
npm run dev
```
- Login as ADMIN
- Navigate to: `http://localhost:3000/admin/audit`
- See audit logs table

---

## 🎯 **What's Working**

After setup, these are automatically logged:
- ✅ User login (success/failure)
- ✅ API errors
- ✅ Request metadata (IP, user agent)

---

## 📝 **Add More Logging**

In any API route:

```typescript
import { audit } from '@/lib/audit';
import { createAuditContext } from '@/lib/audit/helpers';

export async function POST(request: NextRequest) {
  const user = await getUser();
  
  const context = createAuditContext(user, {
    ipAddress: request.headers.get('x-forwarded-for'),
  });
  
  // Log data access
  await audit.logDataAccess(context, 'user.viewed', {
    userId: id,
  });
  
  // Your logic...
}
```

---

## 🐛 **Troubleshooting**

### Error: "RETRACED_API_TOKEN is required"
**Fix:** Make sure `.env.local` has:
```
AUDIT_PROVIDER="prisma"
ENABLE_AUDIT_LOGGING=true
```

### Error: "AuditLog table not found"
**Fix:** Run:
```bash
npm run db:push
```

### Error: "logDataAccess is not a function"
**Fix:** Update was applied, restart:
```bash
npm run dev
```

---

## 📚 **Full Documentation**

- **Setup:** `AUDIT_SETUP_CUSTOM.md`
- **Implementation:** `AUDIT_IMPLEMENTATION_COMPLETE.md`
- **Summary:** `AUDIT_FINAL_SUMMARY.md`

---

**That's it! Audit system is ready!** 🎉
