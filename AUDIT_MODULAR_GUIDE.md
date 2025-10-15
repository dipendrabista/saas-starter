# 📦 Audit System - Modular Package Guide

## ✅ Current Status

Your audit system is **already modular** and can be used in other projects!

---

## 📁 Package Structure

```
lib/audit/
├── package.json          # Package configuration ✅
├── index.ts              # Main entry point ✅
├── types.ts              # TypeScript types ✅
├── config.ts             # Configuration ✅
├── prisma-service.ts     # Prisma-based audit ✅
├── custom-service.ts     # Custom SQL audit ✅
├── service.ts            # Retraced integration ✅
├── utils.ts              # Utility functions ✅
├── helpers.ts            # Helper functions ✅
├── middleware.ts         # API middleware ✅
├── hooks.ts              # React hooks ✅
├── free-config.ts        # Free audit config ✅
└── README.md             # Documentation ✅
```

---

## 🚀 Option 1: Use in Same Monorepo (Recommended)

### Step 1: Import Directly
```typescript
// In any Next.js project in your monorepo
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { AUDIT_EVENTS } from '@/lib/audit/types';
```

### Step 2: Configure Environment
```bash
# .env
AUDIT_PROVIDER=prisma
ENABLE_AUDIT_LOGGING=true
```

### Step 3: Use in API Route
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';

export async function POST(request: NextRequest) {
  const auditContext = createAuditContextFromHeaders(request, user);
  
  // Your logic here
  
  await audit.logDataModification(
    auditContext,
    'user.created',
    { userId: user.id }
  );
}
```

---

## 🚀 Option 2: Publish as NPM Package

### Step 1: Update package.json
```bash
cd "C:\Dipendra\Full Saas Starter\lib\audit"
```

Update `package.json`:
```json
{
  "name": "@your-company/audit-system",
  "version": "1.0.0",
  "main": "index.ts",
  "exports": {
    ".": "./index.ts",
    "./types": "./types.ts",
    "./config": "./config.ts",
    "./middleware": "./middleware.ts",
    "./hooks": "./hooks.ts"
  }
}
```

### Step 2: Publish to NPM (Public)
```bash
npm login
npm publish --access public
```

### Step 3: Publish to NPM (Private)
```bash
npm login
npm publish
```

### Step 4: Use in Other Project
```bash
npm install @your-company/audit-system
```

```typescript
import { audit, createAuditContextFromHeaders } from '@your-company/audit-system';
import { AUDIT_EVENTS } from '@your-company/audit-system/types';
```

---

## 🚀 Option 3: Use as Git Submodule

### Step 1: Create Git Repository
```bash
cd "C:\Dipendra\Full Saas Starter\lib\audit"
git init
git add .
git commit -m "Initial audit system"
git remote add origin https://github.com/your-org/audit-system.git
git push -u origin main
```

### Step 2: Add to Other Project
```bash
cd /path/to/other-project
git submodule add https://github.com/your-org/audit-system.git lib/audit
```

### Step 3: Update Submodule
```bash
git submodule update --remote
```

---

## 🚀 Option 4: Copy Directory (Quick & Easy)

### Step 1: Copy Audit Folder
```bash
# Copy entire audit folder to new project
cp -r "C:\Dipendra\Full Saas Starter\lib\audit" /path/to/new-project/lib/
```

### Step 2: Install Dependencies
```bash
cd /path/to/new-project
npm install @prisma/client
```

### Step 3: Configure
```bash
# .env
AUDIT_PROVIDER=prisma
ENABLE_AUDIT_LOGGING=true
```

### Step 4: Use Directly
```typescript
import { audit } from '@/lib/audit';
```

---

## 📋 What's Included (All Modular)

### 1. **Multiple Providers**
- ✅ Prisma-based (SQLite, PostgreSQL, MySQL)
- ✅ Custom SQL (Raw queries)
- ✅ Retraced (SaaS)

### 2. **Full API**
```typescript
audit.logAuth()          // Authentication events
audit.logUser()          // User management
audit.logDataAccess()    // Data access
audit.logDataModification() // Data changes
audit.logError()         // Error tracking
audit.logAuthorization() // Permission checks
audit.search()           // Search logs
audit.getStats()         // Statistics
```

### 3. **React Hooks**
```typescript
import { useAudit } from '@/lib/audit/hooks';

const { logAuth, logUser } = useAudit();
```

### 4. **Middleware**
```typescript
import { auditMiddleware } from '@/lib/audit/middleware';

// Automatic API logging
```

### 5. **Type Safety**
```typescript
import { AUDIT_EVENTS, AUDIT_CATEGORIES } from '@/lib/audit/types';
```

---

## 🎯 Recommended Approach

**For Your Use Case:** Option 1 (Same Monorepo) or Option 4 (Copy Directory)

### Why?
- ✅ **Fastest setup** - Just copy and use
- ✅ **No dependencies** - Self-contained
- ✅ **Customizable** - Modify as needed
- ✅ **No publishing needed** - Works immediately

---

## 📝 Quick Start for New Project

### 1. Copy Audit System
```bash
cp -r "C:\Dipendra\Full Saas Starter\lib\audit" /path/to/new-project/lib/
```

### 2. Add to Prisma Schema
```prisma
// In new project's schema.prisma
model AuditLog {
  id             String   @id @default(cuid())
  action         String
  resource       String
  resourceId     String?
  actorId        String?
  actorName      String
  actorEmail     String?
  actorRole      String?
  targetId       String?
  targetName     String?
  targetType     String?
  metadata       String?
  severity       String   @default("LOW")
  category       String   @default("DATA_ACCESS")
  ipAddress      String?
  userAgent      String?
  sessionId      String?
  tenantId       String?
  projectId      String?
  organizationId String?
  timestamp      DateTime @default(now())
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  actor          User?    @relation("AuditActor", fields: [actorId], references: [id], onDelete: Cascade)
  tenant         Tenant?  @relation(fields: [tenantId], references: [id])
  
  @@index([action])
  @@index([resource])
  @@index([actorId])
  @@index([tenantId])
  @@index([timestamp])
  @@index([severity])
  @@index([category])
}
```

### 3. Configure Environment
```bash
# .env
AUDIT_PROVIDER=prisma
ENABLE_AUDIT_LOGGING=true
```

### 4. Run Migrations
```bash
npx prisma db push
```

### 5. Use in API
```typescript
import { audit, createAuditContextFromHeaders } from '@/lib/audit';

export async function POST(request: NextRequest) {
  const context = createAuditContextFromHeaders(request, user);
  await audit.logAuth(context, 'user.login', { success: true });
}
```

**That's it!** 🎉

---

## 🔄 Keep Audit System Updated

### If Using Copy Approach:
```bash
# In Full Saas Starter (source)
cd "C:\Dipendra\Full Saas Starter\lib\audit"

# Copy updates to other project
cp -r . /path/to/new-project/lib/audit/
```

### If Using Git Submodule:
```bash
# In new project
git submodule update --remote
```

---

## 📦 Dependencies Required

```json
{
  "dependencies": {
    "@prisma/client": "^5.22.0", // For Prisma provider
    "next": "^14.0.0"             // Next.js
  }
}
```

---

## ✅ Ready to Use!

Your audit system is **100% modular** and can be:
- ✅ Copied to any Next.js project
- ✅ Published as NPM package
- ✅ Used as Git submodule
- ✅ Shared across monorepo

**कुनै पनि project मा copy गरेर सिधै use गर्न सकिन्छ!** 🚀

---

## 🎓 Example Projects Using This Audit System

1. **Full Saas Starter** (current) ✅
2. **appadmin** - Copy `lib/audit` folder
3. **appserver** - Copy `lib/audit` folder
4. **Any Next.js project** - Copy `lib/audit` folder

All will work the same way! 🎉

