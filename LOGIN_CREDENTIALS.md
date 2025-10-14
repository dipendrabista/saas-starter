# 🔐 Login Credentials for Testing

## ❌ **Why Audit Dashboard Redirects to Login:**

**Reason:** You are not logged in!

The admin layout checks authentication via `/api/auth/me`. If no authentication token is found, it redirects to the login page.

---

## ✅ **Solution: Login First!**

### **Step 1: Visit Login Page**

```
http://localhost:3000/auth/login
```

### **Step 2: Use Test Credentials**

---

## 👥 **Available Test Users:**

### **1. Super Admin (Full System Access)**

```
Email: superadmin@example.com
Password: password123
Role: SUPER_ADMIN
```

**Can Access:**

- ✅ All admin pages
- ✅ Audit logs
- ✅ System administration
- ✅ All tenants

---

### **2. Admin (Tenant Admin)**

```
Email: admin@example.com
Password: password123
Role: ADMIN
```

**Can Access:**

- ✅ Admin dashboard
- ✅ Audit logs
- ✅ Tenant management
- ✅ User management

---

### **3. Regular User**

```
Email: test@example.com
Password: password123
Role: USER
```

**Can Access:**

- ✅ User dashboard
- ❌ No admin access
- ❌ No audit logs access

---

### **4. Your Personal Account**

```
Email: punojbista55@gmail.com
Password: Dipen@455
Role: USER
```

---

## 🔄 **Login Flow:**

```
1. Visit: http://localhost:3000/auth/login
2. Enter credentials (e.g., admin@example.com / password123)
3. Click "Login"
4. You'll be redirected to dashboard
5. Navigate to "Audit Logs" in sidebar
6. ✅ Access granted!
```

---

## 🎯 **To Access Audit Dashboard:**

### **Option 1: Direct URL (After Login)**

```bash
# Login first, then visit:
http://localhost:3000/admin/audit
```

### **Option 2: Via Sidebar**

```
1. Login
2. Look at sidebar
3. Click "Audit Logs"
4. ✅ Done!
```

---

## 🛡️ **Authentication Requirements:**

The admin layout (`app/admin/layout.tsx`) checks:

1. ✅ **Is user logged in?**
   - Checks `/api/auth/me`
   - Looks for `access_token` cookie

2. ✅ **Is user an admin?**
   - Checks `user.role === 'ADMIN'` or `'SUPER_ADMIN'`

3. ✅ **Redirects if fails:**
   - Not logged in → `/auth/login?redirect=/admin`
   - Not admin → `/dashboard`

---

## 🔧 **If Login Doesn't Work:**

### **Check 1: Database Seeded?**

```bash
npm run db:seed
```

### **Check 2: Users Exist?**

```bash
# Open Prisma Studio
npm run db:studio

# Check Users table
# Look for: admin@example.com
```

### **Check 3: Clear Cookies**

```
1. Open DevTools (F12)
2. Application tab
3. Cookies
4. Delete all cookies for localhost:3000
5. Try login again
```

---

## 📝 **Seed Script Info:**

**File:** `scripts/seed-database.ts`

**What it creates:**

- ✅ 2 Tenants (demo-tenant, super-admin)
- ✅ 5 Users (including admins)
- ✅ Organizations
- ✅ Projects
- ✅ Roles and permissions

**Run seed:**

```bash
npm run db:seed
```

---

## 🎯 **Quick Start:**

```bash
# 1. Make sure database is seeded
npm run db:seed

# 2. Start dev server
npm run dev

# 3. Login
Visit: http://localhost:3000/auth/login
Email: admin@example.com
Password: password123

# 4. Access Audit Logs
Visit: http://localhost:3000/admin/audit
OR click "Audit Logs" in sidebar

✅ Done!
```

---

## ⚠️ **Common Issues:**

### **Issue 1: 401 Unauthorized**

**Solution:** You're not logged in. Login first!

### **Issue 2: Redirects to /dashboard**

**Solution:** You're logged in as USER, not ADMIN. Use admin credentials.

### **Issue 3: "User not found"**

**Solution:** Run `npm run db:seed` to create test users.

---

## 🎉 **Summary:**

**Problem:** Audit dashboard redirects to login  
**Reason:** Not authenticated  
**Solution:** Login with admin credentials!

**Credentials:**

```
Email: admin@example.com
Password: password123
```

**Then visit:** `http://localhost:3000/admin/audit`

**✅ That's it!**
