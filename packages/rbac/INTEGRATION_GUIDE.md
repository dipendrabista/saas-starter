# 🔌 RBAC Module - Integration Guide

Quick guide to integrate the modular RBAC system into **any** project.

---

## 📋 Prerequisites

- ✅ Node.js 18+
- ✅ Prisma ORM
- ✅ React 18+ (for UI components)
- ✅ Next.js 14+ (optional, for API routes)

---

## 🚀 Step-by-Step Integration

### Step 1: Copy the RBAC Module

```bash
# From SaaS Starter project
cp -r packages/rbac your-project/packages/rbac

# Or use rsync
rsync -av packages/rbac/ your-project/packages/rbac/
```

---

### Step 2: Update Prisma Schema

Add these models to your `prisma/schema.prisma`:

```prisma
model Role {
  id             String   @id @default(cuid())
  name           String
  slug           String
  description    String?
  isSystem       Boolean  @default(false)
  isActive       Boolean  @default(true)
  tenantId       String?
  organizationId String?
  projectId      String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  rolePermissions RolePermission[]
  userRoles       UserRole[]

  @@unique([slug, tenantId])
  @@index([tenantId])
  @@index([isSystem])
  @@index([isActive])
}

model Permission {
  id             String   @id @default(cuid())
  name           String
  slug           String   @unique
  description    String?
  resource       String
  action         String
  isSystem       Boolean  @default(false)
  isActive       Boolean  @default(true)
  tenantId       String?
  organizationId String?
  projectId      String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  rolePermissions       RolePermission[]
  permissionDependencies PermissionDependency[] @relation("PermissionToDependency")
  dependentPermissions   PermissionDependency[] @relation("DependencyToPermission")

  @@unique([resource, action, tenantId])
  @@index([resource])
  @@index([isSystem])
}

model UserRole {
  id         String    @id @default(cuid())
  userId     String
  roleId     String
  isActive   Boolean   @default(true)
  grantedBy  String?
  expiresAt  DateTime?
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  role Role @relation(fields: [roleId], references: [id], onDelete: Cascade)

  @@unique([userId, roleId])
  @@index([userId])
  @@index([roleId])
  @@index([isActive])
}

model RolePermission {
  id           String   @id @default(cuid())
  roleId       String
  permissionId String
  isActive     Boolean  @default(true)
  grantedBy    String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  role       Role       @relation(fields: [roleId], references: [id], onDelete: Cascade)
  permission Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@unique([roleId, permissionId])
  @@index([roleId])
  @@index([permissionId])
  @@index([isActive])
}

model PermissionDependency {
  id           String  @id @default(cuid())
  permissionId String
  dependsOnId  String
  isRequired   Boolean @default(true)

  permission Permission @relation("PermissionToDependency", fields: [permissionId], references: [id], onDelete: Cascade)
  dependsOn  Permission @relation("DependencyToPermission", fields: [dependsOnId], references: [id], onDelete: Cascade)

  @@unique([permissionId, dependsOnId])
  @@index([permissionId])
  @@index([dependsOnId])
}
```

Run migration:
```bash
npx prisma db push
# or
npx prisma migrate dev --name add_rbac_models
```

---

### Step 3: Update TypeScript Config

Add to `tsconfig.json`:

```json
{
  "compilerOptions": {
    "paths": {
      "@/packages/rbac": ["./packages/rbac"],
      "@/packages/rbac/*": ["./packages/rbac/*"]
    }
  }
}
```

---

### Step 4: Seed Initial Data

Create `prisma/seeds/rbac.ts`:

```typescript
import { PrismaClient } from '@prisma/client';
import { DEFAULT_PERMISSION_DEPENDENCIES } from '@/packages/rbac';

const prisma = new PrismaClient();

async function seedRBAC() {
  console.log('🌱 Seeding RBAC...');

  // Create system roles
  const roles = await prisma.role.createMany({
    data: [
      {
        name: 'Super Admin',
        slug: 'super_admin',
        description: 'Full system access',
        isSystem: true,
      },
      {
        name: 'Admin',
        slug: 'admin',
        description: 'Tenant administrator',
        isSystem: true,
      },
      {
        name: 'Manager',
        slug: 'manager',
        description: 'Mid-level manager',
        isSystem: true,
      },
      {
        name: 'User',
        slug: 'user',
        description: 'Standard user',
        isSystem: true,
      },
    ],
    skipDuplicates: true,
  });

  // Create permissions
  const permissions = await prisma.permission.createMany({
    data: [
      // User permissions
      { name: 'View Users', slug: 'user:read', resource: 'user', action: 'read', isSystem: true },
      { name: 'Create Users', slug: 'user:create', resource: 'user', action: 'create', isSystem: true },
      { name: 'Edit Users', slug: 'user:update', resource: 'user', action: 'update', isSystem: true },
      { name: 'Delete Users', slug: 'user:delete', resource: 'user', action: 'delete', isSystem: true },
      
      // Role permissions
      { name: 'View Roles', slug: 'role:read', resource: 'role', action: 'read', isSystem: true },
      { name: 'Create Roles', slug: 'role:create', resource: 'role', action: 'create', isSystem: true },
      { name: 'Edit Roles', slug: 'role:update', resource: 'role', action: 'update', isSystem: true },
      { name: 'Delete Roles', slug: 'role:delete', resource: 'role', action: 'delete', isSystem: true },
      { name: 'Assign Roles', slug: 'role:assign', resource: 'role', action: 'assign', isSystem: true },
      
      // Permission permissions
      { name: 'View Permissions', slug: 'permission:read', resource: 'permission', action: 'read', isSystem: true },
      { name: 'Create Permissions', slug: 'permission:create', resource: 'permission', action: 'create', isSystem: true },
      { name: 'Edit Permissions', slug: 'permission:update', resource: 'permission', action: 'update', isSystem: true },
      { name: 'Delete Permissions', slug: 'permission:delete', resource: 'permission', action: 'delete', isSystem: true },
      { name: 'Assign Permissions', slug: 'permission:assign', resource: 'permission', action: 'assign', isSystem: true },
    ],
    skipDuplicates: true,
  });

  // Fetch created permissions
  const allPermissions = await prisma.permission.findMany();
  
  // Create permission dependencies
  for (const dep of DEFAULT_PERMISSION_DEPENDENCIES) {
    const permission = allPermissions.find(p => p.slug === dep.permissionId);
    const dependsOn = allPermissions.find(p => p.slug === dep.dependsOnId);
    
    if (permission && dependsOn) {
      await prisma.permissionDependency.create({
        data: {
          permissionId: permission.id,
          dependsOnId: dependsOn.id,
          isRequired: dep.isRequired,
        },
      }).catch(() => {}); // Ignore duplicates
    }
  }

  console.log('✅ RBAC seeded successfully!');
}

seedRBAC()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

Run seed:
```bash
npx tsx prisma/seeds/rbac.ts
```

---

### Step 5: Initialize RBAC in Your App

In your `app/layout.tsx` or main entry point:

```typescript
import { RBAC } from '@/packages/rbac';
import { prisma } from '@/lib/prisma';

// Initialize on server startup
async function initializeRBAC() {
  const rbac = RBAC.getInstance();
  
  const permissions = await prisma.permission.findMany();
  const dependencies = await prisma.permissionDependency.findMany();
  
  await rbac.initialize({ permissions, dependencies });
  
  console.log('✅ RBAC initialized');
}

// Call once at startup
if (typeof window === 'undefined') {
  initializeRBAC();
}
```

---

### Step 6: Use in Your Components

```typescript
// In a permission management modal
import { getPermissionDependencyManager } from '@/packages/rbac';

function PermissionModal() {
  const depManager = getPermissionDependencyManager();
  
  const handleToggle = (permissionId: string, isSelected: boolean) => {
    if (isSelected) {
      const newSelection = depManager.autoSelectDependencies(
        selectedPermissions,
        permissionId
      );
      setSelectedPermissions(newSelection);
    }
  };
  
  // ... rest of component
}
```

```typescript
// In a role template picker
import { getRoleTemplateManager } from '@/packages/rbac';

function TemplateList() {
  const templates = getRoleTemplateManager().getAllTemplates();
  
  return (
    <div>
      {templates.map(template => (
        <button onClick={() => createFromTemplate(template.id)}>
          {template.name}
        </button>
      ))}
    </div>
  );
}
```

---

### Step 7: Create API Routes (Optional)

Example Next.js API routes:

```typescript
// app/api/rbac/roles/[roleId]/clone/route.ts
import { getRoleCloningManager } from '@/packages/rbac';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: { roleId: string } }
) {
  const body = await request.json();
  const manager = getRoleCloningManager();
  
  const clonedRole = await manager.cloneRole({
    sourceRoleId: params.roleId,
    newRoleName: body.name,
    includePermissions: true,
    prisma,
    userId: currentUser.id,
  });
  
  return Response.json({ success: true, data: clonedRole });
}
```

```typescript
// app/api/rbac/users/bulk-assign/route.ts
import { getBulkAssignmentManager } from '@/packages/rbac';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  const body = await request.json();
  const manager = getBulkAssignmentManager();
  
  const result = await manager.bulkAssignRole({
    prisma,
    userIds: body.userIds,
    roleId: body.roleId,
    grantedBy: currentUser.id,
  });
  
  return Response.json({ success: true, data: result });
}
```

---

## 🎯 Quick Examples

### Example 1: Simple Integration
```typescript
import { RBAC } from '@/packages/rbac';

const rbac = RBAC.quickSetup();

// Use role templates
const templates = rbac.templates.getAllTemplates();

// Clone a role
const cloned = await rbac.cloning.cloneRole({...});

// Bulk assign
const result = await rbac.bulk.bulkAssignRole({...});
```

---

### Example 2: With React Hook
```typescript
// hooks/useRBAC.ts
import { RBAC } from '@/packages/rbac';

export function useRBAC() {
  return RBAC.getInstance();
}

// In component
function MyComponent() {
  const rbac = useRBAC();
  const templates = rbac.templates.getAllTemplates();
  
  return <TemplateList templates={templates} />;
}
```

---

## ✅ Verification Checklist

- [ ] Copied `packages/rbac` folder
- [ ] Updated Prisma schema
- [ ] Ran migrations
- [ ] Seeded initial data
- [ ] Updated tsconfig.json
- [ ] Initialized RBAC in app
- [ ] Tested basic functionality
- [ ] Created API routes (if needed)
- [ ] Updated documentation

---

## 🐛 Troubleshooting

### Issue: "Cannot find module '@/packages/rbac'"
**Solution:** Check tsconfig.json paths configuration

### Issue: "Permission dependencies not working"
**Solution:** Make sure you called `rbac.initialize()` with permissions and dependencies

### Issue: "Role templates not found"
**Solution:** Templates are loaded by default, check `getRoleTemplateManager()`

### Issue: "Prisma type errors"
**Solution:** Regenerate Prisma client: `npx prisma generate`

---

## 📚 Next Steps

1. Read the [README.md](./README.md) for full API docs
2. Check example implementations in SaaS Starter
3. Customize role templates for your use case
4. Add custom permission dependencies
5. Create UI components for your design system

---

## 🤝 Need Help?

- 📖 Read the README
- 💬 Check existing issues
- 🐛 Report bugs
- ✨ Request features

---

**Integration complete! You now have a modular RBAC system!** 🎉

