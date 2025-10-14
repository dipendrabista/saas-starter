# 🔍 Empty Audit Table - Why & How to Populate

## ❓ **Why is Audit Table Empty?**

```
Audit logs तब मात्र create हुन्छन् जब:
1. ✅ AUDIT_PROVIDER="prisma" configured छ
2. ✅ ENABLE_AUDIT_LOGGING=true छ  
3. ✅ Actual events occur (login, data changes, etc.)
```

**Currently:** You just set up the system, so no events have been logged yet!

---

## ✅ **Fix Applied:**

### **Updated Google OAuth Route:**

Changed import from old service to new audit system:

```diff
- import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
+ import { audit, createAuditContextFromHeaders } from '@/lib/audit';
```

**This ensures login events are properly logged!**

---

## 🎯 **How to Populate Audit Logs:**

### **Method 1: Login/Logout (Automatic)**

```bash
1. Logout if logged in
2. Login again with Google
3. Visit /admin/audit
4. ✅ You should see login event!
```

**Events logged:**
- ✅ `user.login` - Login attempt
- ✅ `user.logout` - Logout
- ✅ `auth.failed` - Failed login

---

### **Method 2: Run Test Script**

```bash
# Quick test to create sample logs
npx tsx test-audit-simple.ts
```

**This creates:**
- ✅ 1 system test event
- ✅ 3 audit function test events
- ✅ Total: ~4 audit logs

---

### **Method 3: Perform Actions (Natural)**

Do normal activities in the app:

```bash
1. ✅ Login/Logout - Creates auth logs
2. ✅ Update profile - Creates user logs
3. ✅ Create organization - Creates system logs
4. ✅ Invite users - Creates invitation logs
5. ✅ Change settings - Creates config logs
```

---

### **Method 4: Manual Test via API**

Create a quick test script:

```typescript
// create-audit-logs.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createTestLogs() {
  console.log('Creating test audit logs...');

  const logs = [
    {
      action: 'user.login',
      resource: 'auth',
      category: 'AUTHENTICATION',
      severity: 'LOW',
      actorName: 'Test User',
      actorEmail: 'test@example.com',
      actorRole: 'ADMIN',
      ipAddress: '127.0.0.1',
      userAgent: 'Test Browser',
      metadata: JSON.stringify({ success: true }),
    },
    {
      action: 'user.profile.update',
      resource: 'user',
      category: 'DATA_MODIFICATION',
      severity: 'MEDIUM',
      actorName: 'Test User',
      actorEmail: 'test@example.com',
      actorRole: 'ADMIN',
      ipAddress: '127.0.0.1',
      userAgent: 'Test Browser',
      metadata: JSON.stringify({ field: 'name' }),
    },
    {
      action: 'system.backup',
      resource: 'system',
      category: 'SYSTEM_ADMINISTRATION',
      severity: 'HIGH',
      actorName: 'System',
      actorEmail: 'system@example.com',
      actorRole: 'SYSTEM',
      ipAddress: '127.0.0.1',
      userAgent: 'Automated Task',
      metadata: JSON.stringify({ status: 'completed' }),
    },
  ];

  for (const log of logs) {
    await prisma.auditLog.create({ data: log });
  }

  console.log(`✅ Created ${logs.length} test audit logs`);
  
  const total = await prisma.auditLog.count();
  console.log(`📊 Total audit logs: ${total}`);
  
  await prisma.$disconnect();
}

createTestLogs();
```

**Run it:**
```bash
npx tsx create-audit-logs.ts
```

---

## 🔄 **Events That Create Audit Logs:**

### **Authentication Events:**
- ✅ Login (Email/Password)
- ✅ Login (Google OAuth) ← **Fixed!**
- ✅ Logout
- ✅ Failed login attempts
- ✅ Password reset
- ✅ Email verification

### **User Management:**
- ✅ User created
- ✅ User updated
- ✅ User deleted
- ✅ Role changed
- ✅ Profile updated

### **Organization/Tenant:**
- ✅ Organization created
- ✅ Organization updated
- ✅ Tenant settings changed
- ✅ User invited
- ✅ Invitation accepted

### **Data Access:**
- ✅ File uploaded
- ✅ File downloaded
- ✅ Data exported
- ✅ Report generated

### **System Events:**
- ✅ Backup created
- ✅ Configuration changed
- ✅ Integration setup
- ✅ API key generated

---

## 📊 **Check Current Logs:**

### **Via Prisma Studio:**
```bash
npm run db:studio
```
Navigate to `AuditLog` table

### **Via SQL Query:**
```bash
# In project directory
npx prisma db execute --stdin <<SQL
SELECT COUNT(*) as total FROM AuditLog;
SQL
```

### **Via Test Script:**
```bash
npx tsx test-audit-simple.ts
```

---

## 🎯 **Quick Start to See Logs:**

### **Option 1: Login Again**
```bash
1. Logout from app
2. Login with Google again
3. Visit /admin/audit
4. ✅ See login event!
```

### **Option 2: Run Test Script**
```bash
npx tsx test-audit-simple.ts
# Then refresh /admin/audit
```

### **Option 3: Perform Actions**
```bash
1. Update your profile
2. Create an organization
3. Invite a user
4. Check /admin/audit
```

---

## ✅ **Expected After Actions:**

```bash
# After login:
Action: user.login
Category: AUTHENTICATION
Severity: LOW
Actor: Your Name
Time: Just now

# After profile update:
Action: user.profile.update
Category: DATA_MODIFICATION
Severity: MEDIUM
Actor: Your Name
Time: Just now
```

---

## 🔍 **Troubleshooting:**

### **Still Empty After Login?**

1. **Check environment:**
   ```bash
   # In .env or .env.local
   AUDIT_PROVIDER="prisma"
   ENABLE_AUDIT_LOGGING=true
   ```

2. **Check console logs:**
   ```bash
   # Should see:
   ✅ Prisma audit service initialized
   📊 Audit logging enabled
   📝 Audit event queued: user.login by your@email.com
   📝 Flushed X audit events
   ```

3. **Check database:**
   ```bash
   npm run db:studio
   # Open AuditLog table
   ```

4. **Force flush:**
   ```bash
   # Audit events are queued and flushed every 5 seconds
   # Wait a few seconds after action
   ```

---

## 📝 **Summary:**

**Why Empty:**
- ✅ System just set up
- ✅ No events occurred yet
- ✅ Google login import was wrong (now fixed!)

**How to Populate:**
1. ✅ **Easiest:** Login again (automatic)
2. ✅ **Quick:** Run test script
3. ✅ **Natural:** Use the app normally

**Next Steps:**
```bash
# 1. Logout
# 2. Login with Google again
# 3. Visit /admin/audit
# 4. ✅ See login event!
```

---

**Audit logs अब create हुनेछन् जब तपाईं actions perform गर्नुहुन्छ!** 🚀

**Start by:** Logging out and logging in again to see first audit event!
