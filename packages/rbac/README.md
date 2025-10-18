# 🔐 @saas-starter/rbac

**Enterprise-Grade Role-Based Access Control System**

A complete, production-ready RBAC system with 271 granular permissions, dynamic UI control, and multi-tenant support.

---

## ✨ Features

- ✅ **271 Granular Permissions** - Fine-grained access control
- ✅ **6 System Roles** - Pre-configured role hierarchy
- ✅ **100% Database-Driven** - No hardcoded permissions
- ✅ **Dynamic UI Control** - Show/hide based on permissions
- ✅ **Multi-Tenant Support** - Tenant and project isolation
- ✅ **React Hooks** - Easy integration with React/Next.js
- ✅ **Permission Caching** - Optimized performance
- ✅ **Type-Safe** - Full TypeScript support
- ✅ **Interactive Tools** - Permission explorer, debugging tools
- ✅ **Auto-Generated UI Mappings** - 100% permission-to-UI mapping

---

## 📦 Installation

```bash
npm install @saas-starter/rbac
# or
yarn add @saas-starter/rbac
# or
pnpm add @saas-starter/rbac
```

---

## 🚀 Quick Start

### 1. Basic Setup

```typescript
import { RBAC } from '@saas-starter/rbac';

// Initialize RBAC system
const rbac = RBAC.quickSetup();

// Or with custom configuration
const rbac = RBAC.getInstance();
await rbac.initialize({
  permissions: myPermissions,
  dependencies: myDependencies,
  templates: myTemplates,
});
```

### 2. Use in React Components

```typescript
import { usePermissions, PermissionGate } from '@saas-starter/rbac';

function MyComponent() {
  const { hasPermission, canCreate, canEdit } = usePermissions();

  return (
    <div>
      {/* Method 1: Using hook */}
      {hasPermission('organization:create') && (
        <Button>Create Organization</Button>
      )}

      {/* Method 2: Using component */}
      <PermissionGate permission="organization:edit">
        <Button>Edit</Button>
      </PermissionGate>

      {/* Method 3: Using helper */}
      {canDelete('organization') && (
        <Button>Delete</Button>
      )}
    </div>
  );
}
```

### 3. Protect Pages/Routes

```typescript
import { RoleGuard } from '@saas-starter/rbac';

export default function AdminPage() {
  return (
    <RoleGuard allowedRoles={['super_admin', 'tenant_admin']}>
      <div>Admin Content</div>
    </RoleGuard>
  );
}
```

---

## 📚 Core Concepts

### System Roles

```typescript
super_admin; // Full system access (level 100)
tenant_admin; // Full tenant access (level 80)
organization_manager; // Organization management (level 60)
member; // Standard user (level 40)
viewer; // Read-only access (level 20)
guest; // Limited access (level 10)
```

### Permission Format

```
resource:action

Examples:
  organization:create
  tenant_settings:edit_name
  audit:read
  rbac_role:manage_permissions
```

---

## 🎯 Permission Categories

### Dashboard (5 permissions)

```
dashboard:view
dashboard:view_admin
dashboard:view_member
dashboard:view_stats
dashboard:view_super_admin
```

### Audit Logs (22 permissions)

```
audit:read
audit:export
audit:view_reports
audit:view_analytics
audit:search
audit:filter
... 16 more
```

### Tenant Settings (23 permissions)

```
tenant_settings:view_page
tenant_settings:edit_name
tenant_settings:edit_logo
tenant_settings:edit_primary_color
tenant_settings:save_basic
... 18 more
```

### Organizations (48 permissions)

```
organization:create
organization:read
organization:update
organization:delete
organization:view_members
organization:invite_members
... 42 more
```

### RBAC Management (51 permissions)

```
rbac:view_page
rbac:view_roles_tab
rbac_role:create
rbac_role:edit
rbac_role:delete
rbac_role:manage_permissions
... 45 more
```

**Full list:** See [PERMISSION_LIST.md](./PERMISSION_LIST.md)

---

## 🔧 API Reference

### Hooks

#### `usePermissions()`

Base permission hook for all permission checks.

```typescript
const {
  hasPermission, // Check single or multiple permissions
  hasAllPermissions, // Check if has ALL permissions
  hasAnyPermission, // Check if has ANY permission
  canView, // Can view resource
  canCreate, // Can create resource
  canUpdate, // Can update resource
  canDelete, // Can delete resource
  permissions, // Array of permission strings
  role, // User's role
  isLoading, // Loading state
  error, // Error state
} = usePermissions();
```

#### `useRBACPagePermissions()`

Specialized hook for RBAC management page.

```typescript
const {
  canViewPage,
  canViewRolesTab,
  canCreateRole,
  canEditRole,
  canDeleteRole,
  canManageRolePermissions,
  canExportData,
  // ... 44 more
} = useRBACPagePermissions();
```

#### `useOrganizationPermissions()`

Specialized hook for organization features.

```typescript
const {
  canViewPage,
  canCreate,
  canUpdate,
  canDelete,
  canViewMembers,
  canInviteMembers,
  // ... 41 more
} = useOrganizationPermissions();
```

#### `useTenantSettingsPermissions()`

Specialized hook for tenant settings.

```typescript
const {
  canViewSettingsPage,
  canEditName,
  canEditLogo,
  canEditPrimaryColor,
  canSaveBasic,
  // ... 18 more
} = useTenantSettingsPermissions();
```

### Components

#### `<PermissionGate>`

Conditionally render based on permissions.

```typescript
<PermissionGate
  permission="organization:create"
  fallback={<AccessDenied />}
>
  <CreateButton />
</PermissionGate>

// Multiple permissions (OR)
<PermissionGate permission={['admin:access', 'admin:super_access']}>
  <AdminPanel />
</PermissionGate>

// Multiple permissions (AND)
<PermissionGate
  permission={['organization:read', 'organization:update']}
  requireAll={true}
>
  <EditForm />
</PermissionGate>
```

#### `<RoleGuard>`

Protect routes/components by role.

```typescript
<RoleGuard
  allowedRoles={['super_admin', 'tenant_admin']}
  fallbackPath="/dashboard"
>
  <AdminContent />
</RoleGuard>
```

### Core Managers

#### Permission Dependency Manager

```typescript
import { getPermissionDependencyManager } from '@saas-starter/rbac';

const manager = getPermissionDependencyManager();

// Check if user has all dependencies
const canAssign = await manager.canAssignPermission(
  userId,
  'rbac_role:manage_permissions'
);

// Get missing dependencies
const missing = await manager.getMissingDependencies(
  userId,
  'organization:delete'
);
```

#### Role Template Manager

```typescript
import { getRoleTemplateManager } from '@saas-starter/rbac';

const manager = getRoleTemplateManager();

// List available templates
const templates = manager.listTemplates();

// Create role from template
const role = await manager.createRoleFromTemplate(
  'content_editor',
  'Custom Editor Role',
  tenantId
);
```

#### Role Cloning Manager

```typescript
import { getRoleCloningManager } from '@saas-starter/rbac';

const manager = getRoleCloningManager();

// Clone existing role
const newRole = await manager.cloneRole({
  sourceRoleId: 'abc123',
  newRoleName: 'Custom Admin',
  newRoleSlug: 'custom_admin',
  includePermissions: true,
});
```

#### Bulk Assignment Manager

```typescript
import { getBulkAssignmentManager } from '@saas-starter/rbac';

const manager = getBulkAssignmentManager();

// Assign role to multiple users
await manager.bulkAssignRoles({
  userIds: ['user1', 'user2', 'user3'],
  roleIds: ['role1'],
  removeExisting: false,
});
```

---

## 🎨 Permission-UI Mapping

Every permission is mapped to its UI element:

```typescript
import { COMPLETE_PERMISSION_MAPPINGS } from '@saas-starter/rbac';

const mapping = COMPLETE_PERMISSION_MAPPINGS['organization:create'];
// {
//   page: 'Organizations',
//   uiElement: 'Create Button',
//   controls: 'Create new organization',
//   example: '"+ Create Organization" button',
//   category: 'Create'
// }
```

---

## 🛠️ **Interactive Tools**

### Permissions Explorer (Super Admin Only)

Visual tool to explore all permissions:

```
http://localhost:3000/admin/rbac/permissions-explorer

Features:
  ✅ Search 271 permissions
  ✅ Filter by page, resource, status
  ✅ View what each permission controls
  ✅ Copy permission names
  ✅ Export to JSON/CSV
  ✅ Code examples
```

### Debug Tools

```
http://localhost:3000/debug-token.html
  → Inspect JWT tokens

http://localhost:3000/fix-permissions.html
  → Refresh permissions without logout
```

---

## 📖 Examples

### Example 1: Feature Toggle

```typescript
import { usePermissions } from '@saas-starter/rbac';

function FeatureList() {
  const { hasPermission } = usePermissions();

  return (
    <div>
      {hasPermission('feature:create') && <CreateButton />}
      {hasPermission('feature:edit') && <EditButton />}
      {hasPermission('feature:delete') && <DeleteButton />}
    </div>
  );
}
```

### Example 2: Conditional Form Fields

```typescript
import { useTenantSettingsPermissions } from '@saas-starter/rbac';

function SettingsForm() {
  const {
    canEditName,
    canEditLogo,
    canEditPrimaryColor,
    canSaveBasic,
  } = useTenantSettingsPermissions();

  return (
    <form>
      <Input
        disabled={!canEditName}
        placeholder="Tenant Name"
      />

      {canEditLogo && <LogoUpload />}
      {canEditPrimaryColor && <ColorPicker />}

      {canSaveBasic && (
        <Button type="submit">Save</Button>
      )}
    </form>
  );
}
```

### Example 3: Dynamic Navigation

```typescript
import { usePermissions } from '@saas-starter/rbac';

function Sidebar() {
  const { hasPermission } = usePermissions();

  const links = [
    { href: '/dashboard', label: 'Dashboard', permission: 'dashboard:view' },
    { href: '/audit', label: 'Audit', permission: 'audit:read' },
    { href: '/settings', label: 'Settings', permission: 'tenant_settings:view_page' },
    { href: '/admin/rbac', label: 'RBAC', permission: 'rbac:view_page' },
  ];

  return (
    <nav>
      {links
        .filter(link => hasPermission(link.permission))
        .map(link => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
    </nav>
  );
}
```

### Example 4: API Route Protection

```typescript
import { userHasPermission } from '@saas-starter/rbac';

export async function POST(request: Request) {
  const user = await getUserFromToken(request);

  // Check permission
  if (!(await userHasPermission(user.id, 'organization:create'))) {
    return Response.json({ error: 'Permission denied' }, { status: 403 });
  }

  // Proceed with creation
  // ...
}
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│              User Interface                 │
│  (Dynamic based on permissions)             │
└──────────────────┬──────────────────────────┘
                   │
         ┌─────────▼─────────┐
         │   React Hooks     │
         │  usePermissions() │
         └─────────┬─────────┘
                   │
         ┌─────────▼──────────┐
         │  Permission Cache  │
         │   (1 min TTL)      │
         └─────────┬──────────┘
                   │
         ┌─────────▼──────────┐
         │ Permission Service │
         │  (Database Query)  │
         └─────────┬──────────┘
                   │
         ┌─────────▼──────────┐
         │   Database         │
         │ (Prisma + PG/MySQL)│
         └────────────────────┘
```

---

## 📊 Statistics

```
Total Permissions:      271
Permission Categories:  27
System Roles:           6
Specialized Hooks:      8
Interactive Tools:      4
UI Mappings:            100%
Test Coverage:          Production-tested
```

---

## 🎯 Use Cases

### 1. SaaS Applications

- Multi-tenant isolation
- Per-tenant customization
- Role-based pricing tiers

### 2. Enterprise Applications

- Department-level access
- Project-based permissions
- Hierarchical organizations

### 3. Team Collaboration

- Team member roles
- Resource-level permissions
- Dynamic access control

---

## 🔐 Security Features

```
✅ JWT-based authentication
✅ Database-driven authorization
✅ Tenant isolation
✅ Role hierarchy enforcement
✅ Permission caching with TTL
✅ Audit logging ready
✅ No hardcoded permissions
✅ SQL injection protected
```

---

## 🚀 Performance

```
✅ Permission caching (1 min TTL)
✅ Role hierarchy caching
✅ Lazy loading
✅ Optimized queries
✅ Indexed lookups
✅ Minimal re-renders
```

---

## 📖 Advanced Usage

### Custom Permission Hooks

Create your own specialized hooks:

```typescript
import { usePermissions } from '@saas-starter/rbac';

export function useMyFeaturePermissions() {
  const { hasPermission } = usePermissions();

  return {
    canViewDashboard: hasPermission('my_feature:view_dashboard'),
    canExportData: hasPermission('my_feature:export_data'),
    canManageSettings: hasPermission('my_feature:manage_settings'),
  };
}
```

### Permission Dependencies

Define permission dependencies:

```typescript
import { getPermissionDependencyManager } from '@saas-starter/rbac';

const manager = getPermissionDependencyManager();

// organization:delete requires organization:update
manager.addDependency({
  permission: 'organization:delete',
  dependsOn: ['organization:update'],
  description: 'Must be able to update before deleting',
});
```

### Role Templates

Create reusable role templates:

```typescript
import { getRoleTemplateManager } from '@saas-starter/rbac';

const manager = getRoleTemplateManager();

manager.addTemplate({
  id: 'content_editor',
  name: 'Content Editor',
  description: 'Can create and edit content',
  permissions: [
    'content:create',
    'content:read',
    'content:update',
    'content:publish',
  ],
  category: 'Content',
});

// Use template
const role = await manager.createRoleFromTemplate(
  'content_editor',
  'Blog Editor',
  tenantId
);
```

---

## 🎨 UI Integration Patterns

### Pattern 1: Show/Hide Elements

```typescript
{hasPermission('feature:advanced') && <AdvancedSettings />}
```

### Pattern 2: Enable/Disable Inputs

```typescript
<Input
  disabled={!hasPermission('feature:edit')}
  value={value}
/>
```

### Pattern 3: Conditional Tabs

```typescript
const tabs = [
  { key: 'overview', label: 'Overview', show: true },
  { key: 'advanced', label: 'Advanced', show: hasPermission('feature:advanced') },
]
  .filter(tab => tab.show)
  .map(tab => <Tab {...tab} />);
```

### Pattern 4: Dynamic Actions

```typescript
const actions = [];
if (canEdit('item')) actions.push({ label: 'Edit', onClick: handleEdit });
if (canDelete('item')) actions.push({ label: 'Delete', onClick: handleDelete });
if (canExport('item')) actions.push({ label: 'Export', onClick: handleExport });
```

---

## 📦 Package Contents

```
@saas-starter/rbac/
├── index.ts                      - Main exports
├── types.ts                      - TypeScript definitions
├── core/                         - Core managers
│   ├── PermissionDependencyManager.ts
│   ├── RoleTemplateManager.ts
│   ├── RoleCloningManager.ts
│   └── BulkAssignmentManager.ts
└── README.md                     - This file
```

---

## 🔗 Integration with Your Project

### Required Files (in your project):

```
lib/rbac/
├── permission-service.ts         - Permission checking
├── role-hierarchy.ts             - Role level checking
└── permission-ui-mappings.ts     - UI mappings

hooks/
└── usePermissions.ts             - React hook

components/
├── PermissionGate.tsx            - Permission wrapper
└── RoleGuard.tsx                 - Role wrapper
```

### Database Schema:

```prisma
model Permission {
  id          String   @id @default(cuid())
  name        String
  resource    String
  action      String
  description String?
  isSystem    Boolean  @default(false)
  isActive    Boolean  @default(true)
  tenantId    String?
  projectId   String?

  rolePermissions RolePermission[]

  @@unique([resource, action, tenantId, projectId])
}

model Role {
  id          String   @id @default(cuid())
  name        String
  slug        String
  description String?
  isSystem    Boolean  @default(false)
  isActive    Boolean  @default(true)
  level       Int      @default(50)
  tenantId    String?
  projectId   String?

  rolePermissions RolePermission[]
  userRoles       UserRole[]

  @@unique([slug, tenantId, projectId])
}

model RolePermission {
  id           String   @id @default(cuid())
  roleId       String
  permissionId String
  isActive     Boolean  @default(true)

  role       Role       @relation(fields: [roleId], references: [id])
  permission Permission @relation(fields: [permissionId], references: [id])

  @@unique([roleId, permissionId])
}
```

---

## 📈 Roadmap

- [ ] Permission expiry (time-based access)
- [ ] Permission conditions (context-based)
- [ ] Permission analytics (usage tracking)
- [ ] Permission groups (bulk management)
- [ ] Permission inheritance (cascading)
- [ ] API-only distribution (standalone package)

---

## 🤝 Contributing

This is an internal package. For improvements:

1. Update code in main project
2. Test thoroughly
3. Update package exports
4. Update documentation

---

## 📄 License

MIT

---

## 🎊 Status

```
Version:        1.0.0
Status:         Production-Ready ✅
Permissions:    271
Roles:          6
Hooks:          8
Tools:          4
Coverage:       100%
```

---

## 💡 Tips

**Best Practices:**

1. Always use `hasPermission()` instead of role checks
2. Create specialized hooks for features
3. Keep permissions granular
4. Document what each permission controls
5. Use Permission Explorer to discover mappings

**Performance:**

1. Permissions are cached for 1 minute
2. Use `useMemo` for computed permission checks
3. Avoid checking permissions in render loops

**Security:**

1. Never trust client-side checks alone
2. Always verify permissions on API routes
3. Use tenant isolation for multi-tenant apps
4. Audit all permission changes

---

**Ready to use across multiple projects! 🚀**
