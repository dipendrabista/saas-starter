# 🎯 RBAC Package Structure - Reusable Module

## 📦 **Package: @saas-starter/rbac**

Complete, production-ready RBAC system that can be used across multiple projects.

---

## 📁 **Current Structure:**

```
packages/rbac/
├── package.json                    ✅ Already exists
├── index.ts                        ✅ Main export file
├── types.ts                        ⏳ Need to create
├── README.md                       ⏳ Need to create
│
├── core/                           ✅ Core managers
│   ├── PermissionDependencyManager.ts
│   ├── RoleTemplateManager.ts
│   ├── RoleCloningManager.ts
│   └── BulkAssignmentManager.ts
│
├── services/                       ⏳ Move from lib/rbac/
│   ├── permission-service.ts       → Move from lib/rbac/
│   ├── role-hierarchy.ts           → Move from lib/rbac/
│   └── permission-ui-mappings.ts   → Move from lib/rbac/
│
├── hooks/                          ⏳ Move from hooks/
│   ├── usePermissions.ts           → Move from hooks/
│   ├── useRBACPermissions.ts       → Extract from usePermissions
│   ├── useOrganizationPermissions.ts
│   ├── useTenantSettingsPermissions.ts
│   └── index.ts
│
├── components/                     ⏳ Move from components/
│   ├── PermissionGate.tsx          → Move from components/common/
│   ├── RoleGuard.tsx               → Move from lib/auth/
│   └── index.ts
│
├── constants/                      ⏳ Move from lib/constants/
│   ├── roles.ts                    → Move from lib/constants/
│   └── permissions.ts
│
└── utils/                          ⏳ Utilities
    ├── permission-checker.ts       → Helper functions
    └── role-utils.ts
```

---

## 🎯 **Recommended Package Structure:**

```
@saas-starter/rbac/
│
├── 📄 package.json                 - Package metadata
├── 📄 README.md                    - Usage documentation
├── 📄 CHANGELOG.md                 - Version history
├── 📄 index.ts                     - Main exports
├── 📄 types.ts                     - TypeScript types
│
├── 📁 core/                        - Core RBAC logic
│   ├── PermissionManager.ts        - Permission operations
│   ├── RoleManager.ts              - Role operations
│   ├── UserPermissionManager.ts    - User-permission binding
│   ├── PermissionDependencyManager.ts ✅
│   ├── RoleTemplateManager.ts      ✅
│   ├── RoleCloningManager.ts       ✅
│   └── BulkAssignmentManager.ts    ✅
│
├── 📁 services/                    - Business logic
│   ├── permission.service.ts       - Permission checks
│   ├── role-hierarchy.service.ts   - Role hierarchy
│   ├── cache.service.ts            - Caching layer
│   └── ui-mapping.service.ts       - UI mappings
│
├── 📁 hooks/                       - React hooks (Next.js)
│   ├── usePermissions.ts           - Base permission hook
│   ├── useRolePermissions.ts       - Role-specific hooks
│   ├── useDynamicPermissions.ts    - Feature-specific hooks
│   └── index.ts
│
├── 📁 components/                  - React components
│   ├── PermissionGate.tsx          - Permission-based rendering
│   ├── RoleGuard.tsx               - Role-based guards
│   ├── PermissionProvider.tsx      - Context provider
│   └── index.ts
│
├── 📁 constants/                   - Configuration
│   ├── default-roles.ts            - Default role definitions
│   ├── default-permissions.ts      - Default permissions
│   └── permission-mappings.ts      - UI mappings
│
├── 📁 utils/                       - Helper functions
│   ├── permission-checker.ts       - Check utilities
│   ├── role-utils.ts               - Role utilities
│   └── validators.ts               - Validation helpers
│
├── 📁 prisma/                      - Database schema
│   ├── schema.prisma               - RBAC models
│   └── migrations/                 - DB migrations
│
└── 📁 scripts/                     - Seeding & maintenance
    ├── seed-roles.ts               - Seed default roles
    ├── seed-permissions.ts         - Seed permissions
    └── cleanup.ts                  - Database cleanup
```

---

## 🚀 **Files to Move:**

### **1. From `lib/rbac/` → `packages/rbac/services/`**

```
✅ permission-service.ts
✅ role-hierarchy.ts
✅ permission-ui-mappings.ts
✅ constants.ts
```

### **2. From `hooks/` → `packages/rbac/hooks/`**

```
✅ usePermissions.ts (main hook)
✅ Extract specialized hooks:
   - useRBACPagePermissions
   - useOrganizationPermissions
   - useTenantSettingsPermissions
   - useTenantManagementPermissions
```

### **3. From `components/` → `packages/rbac/components/`**

```
✅ components/common/PermissionGate.tsx
✅ lib/auth/role-guard.tsx
```

### **4. From `lib/constants/` → `packages/rbac/constants/`**

```
✅ roles.ts
```

### **5. From `scripts/` → `packages/rbac/scripts/`**

```
✅ seed-rbac-permissions.ts
✅ seed-tenant-management-permissions.ts
✅ seed-organization-permissions.ts
✅ seed-tenant-settings-permissions.ts
✅ seed-rbac-page-permissions.ts
✅ generate-complete-ui-mapping.ts
✅ cleanup-conflicting-permissions.ts
```

---

## 📖 **Package Usage (After Moving):**

### **In Another Project:**

```typescript
// 1. Install package
npm install @saas-starter/rbac

// 2. Import and use
import {
  usePermissions,
  PermissionGate,
  RoleGuard,
  RBAC
} from '@saas-starter/rbac';

// 3. Use in components
function MyComponent() {
  const { hasPermission } = usePermissions();

  return (
    <PermissionGate permission="feature:create">
      <Button>Create Feature</Button>
    </PermissionGate>
  );
}

// 4. Initialize RBAC
const rbac = RBAC.quickSetup();
```

---

## 🎯 **Benefits:**

```
✅ Reusable across projects
✅ Version controlled
✅ Easy to update
✅ Modular design
✅ Type-safe
✅ Well-documented
✅ Production-tested
✅ 271 permissions included
✅ All hooks included
✅ UI components included
```

---

## 💡 **Should I:**

**Option 1: Complete the Package** (Recommended)

```
✅ Move all RBAC files to packages/rbac/
✅ Create proper exports
✅ Add comprehensive README
✅ Make it publishable to npm
✅ Can use in other projects
```

**Option 2: Keep as is**

```
✅ Current structure works
✅ Easier for this project
✅ No import path changes needed
```

---

**Want me to complete the package structure? (Option 1)** 🚀

यसले तपाईंको RBAC system लाई अरू projects मा directly install गरेर use गर्न सकिने बनाउँछ!
