# 🔐 Modular RBAC System

Complete, flexible, and reusable Role-Based Access Control system for SaaS applications.

## ✨ Features

- ✅ **Multi-tenant Support** - Isolated permissions per tenant
- ✅ **Permission Dependencies** - Auto-select required permissions
- ✅ **Role Templates** - Pre-configured roles for common use cases
- ✅ **Role Cloning** - Duplicate roles with all permissions
- ✅ **Bulk Operations** - Assign roles to multiple users at once
- ✅ **TypeScript** - Fully typed for better DX
- ✅ **Database Agnostic** - Works with any Prisma-supported database
- ✅ **Lightweight** - Minimal dependencies
- ✅ **Production Ready** - Battle-tested in production

---

## 📦 Installation

### In Your SaaS Starter Project:
```bash
# Already included! Just import and use
import { rbac } from '@/packages/rbac';
```

### In Other Projects:
```bash
# Copy the packages/rbac folder to your project
cp -r packages/rbac your-project/packages/rbac

# Or create a symlink
ln -s /path/to/saas-starter/packages/rbac your-project/packages/rbac
```

---

## 🚀 Quick Start

### 1. Basic Setup
```typescript
import { RBAC } from '@/packages/rbac';

// Get singleton instance
const rbac = RBAC.getInstance();

// Or use quick setup
const rbac = RBAC.quickSetup();
```

### 2. Initialize with Your Data
```typescript
import { rbac } from '@/packages/rbac';
import { prisma } from '@/lib/prisma';

// Fetch permissions and dependencies from DB
const permissions = await prisma.permission.findMany();
const dependencies = await prisma.permissionDependency.findMany();

// Initialize
await rbac.initialize({
  permissions,
  dependencies,
});
```

---

## 📚 Core Features

### 1. Permission Dependencies

Auto-select required permissions when user selects a permission.

```typescript
import { getPermissionDependencyManager } from '@/packages/rbac';

const depManager = getPermissionDependencyManager();

// Initialize with permissions
depManager.initialize(permissions, dependencies);

// Auto-select dependencies
const selected = new Set(['user:view']);
const newSelection = depManager.autoSelectDependencies(
  selected,
  'user:edit' // This requires 'user:view'
);
// Result: Set(['user:view', 'user:edit'])

// Auto-deselect dependents
const withoutDeps = depManager.autoDeselectDependents(
  new Set(['user:view', 'user:edit']),
  'user:view' // Removing this also removes 'user:edit'
);
// Result: Set([])

// Get dependency message for UI
const message = depManager.getDependencyMessage('user:edit');
// "This permission requires: View Users"
```

---

### 2. Role Templates

Pre-configured roles for common use cases.

```typescript
import { getRoleTemplateManager } from '@/packages/rbac';

const templateManager = getRoleTemplateManager();

// Get all templates
const templates = templateManager.getAllTemplates();

// Get by category
const salesTemplates = templateManager.getTemplatesByCategory('sales');

// Create role from template
const newRole = await templateManager.createRoleFromTemplate(
  'template_sales_rep',
  {
    roleName: 'Junior Sales Rep',
    roleSlug: 'junior_sales_rep',
    tenantId: 'tenant-123',
    prisma,
    userId: 'user-456',
  }
);
```

**Available Templates:**
- 📊 **Sales:** Sales Representative, Sales Manager
- 🎧 **Support:** Support Agent, Support Manager
- 💰 **Finance:** Accountant, Finance Manager
- 📋 **Operations:** Project Manager, Operations Manager
- ✍️ **Content:** Content Creator, Content Manager

---

### 3. Role Cloning

Duplicate roles with all their permissions.

```typescript
import { getRoleCloningManager } from '@/packages/rbac';

const cloningManager = getRoleCloningManager();

// Clone a role
const clonedRole = await cloningManager.cloneRole({
  sourceRoleId: 'role-123',
  newRoleName: 'Senior Manager',
  newRoleSlug: 'senior_manager',
  includePermissions: true,
  tenantId: 'tenant-123',
  prisma,
  userId: 'user-456',
});

// Clone multiple roles
const clonedRoles = await cloningManager.cloneMultipleRoles({
  prisma,
  userId: 'user-456',
  clones: [
    { sourceRoleId: 'role-1', newRoleName: 'Team Lead A' },
    { sourceRoleId: 'role-2', newRoleName: 'Team Lead B' },
  ],
  includePermissions: true,
  tenantId: 'tenant-123',
});

// Merge multiple roles
const mergedRole = await cloningManager.mergeRoles({
  prisma,
  userId: 'user-456',
  sourceRoleIds: ['role-1', 'role-2', 'role-3'],
  newRoleName: 'Super Role',
  tenantId: 'tenant-123',
});
```

---

### 4. Bulk User Assignment

Assign roles to multiple users at once.

```typescript
import { getBulkAssignmentManager } from '@/packages/rbac';

const bulkManager = getBulkAssignmentManager();

// Assign role to multiple users
const result = await bulkManager.bulkAssignRole({
  prisma,
  userIds: ['user-1', 'user-2', 'user-3'],
  roleId: 'role-123',
  grantedBy: 'admin-456',
  expiresAt: new Date('2025-12-31'), // Optional
});

console.log(`Success: ${result.success}, Failed: ${result.failed}`);
console.log('Errors:', result.errors);

// Revoke role from multiple users
const revokeResult = await bulkManager.bulkRevokeRole({
  prisma,
  userIds: ['user-1', 'user-2'],
  roleId: 'role-123',
});

// Replace role for multiple users
const replaceResult = await bulkManager.bulkReplaceRole({
  prisma,
  userIds: ['user-1', 'user-2'],
  oldRoleId: 'role-old',
  newRoleId: 'role-new',
  grantedBy: 'admin-456',
});

// Assign multiple roles to one user
const multiResult = await bulkManager.assignMultipleRoles({
  prisma,
  userId: 'user-123',
  roleIds: ['role-1', 'role-2', 'role-3'],
  grantedBy: 'admin-456',
});
```

---

## 🎯 Integration Examples

### Example 1: Permission Management Modal

```typescript
'use client';

import { useState, useEffect } from 'react';
import { getPermissionDependencyManager } from '@/packages/rbac';

function PermissionModal({ roleId }: { roleId: string }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const depManager = getPermissionDependencyManager();

  const handleToggle = (permissionId: string, isSelected: boolean) => {
    if (isSelected) {
      // Auto-select dependencies
      const newSelection = depManager.autoSelectDependencies(
        selected,
        permissionId
      );
      setSelected(newSelection);
      
      // Show message if dependencies were added
      const deps = depManager.getDependencies(permissionId);
      if (deps.size > 0) {
        toast.info(depManager.getDependencyMessage(permissionId));
      }
    } else {
      // Auto-deselect dependents
      const newSelection = depManager.autoDeselectDependents(
        selected,
        permissionId
      );
      setSelected(newSelection);
      
      // Show message if dependents were removed
      const dependents = depManager.getDependents(permissionId);
      if (dependents.size > 0) {
        toast.warning(depManager.getDependentMessage(permissionId));
      }
    }
  };

  // ... rest of your modal
}
```

---

### Example 2: Role Templates Picker

```typescript
'use client';

import { useState } from 'react';
import { getRoleTemplateManager } from '@/packages/rbac';

function RoleTemplatePicker() {
  const templateManager = getRoleTemplateManager();
  const templates = templateManager.getAllTemplates();

  const handleCreateFromTemplate = async (templateId: string) => {
    const role = await templateManager.createRoleFromTemplate(templateId, {
      roleName: 'My Custom Role',
      tenantId: currentTenant.id,
      prisma,
      userId: currentUser.id,
    });
    
    toast.success(`Role "${role.name}" created from template!`);
  };

  return (
    <div className="grid grid-cols-3 gap-4">
      {templates.map(template => (
        <button
          key={template.id}
          onClick={() => handleCreateFromTemplate(template.id)}
          className="p-4 border rounded hover:border-primary"
        >
          <h3>{template.name}</h3>
          <p className="text-sm text-muted">{template.description}</p>
          <span className="badge">{template.category}</span>
        </button>
      ))}
    </div>
  );
}
```

---

### Example 3: Bulk User Assignment

```typescript
'use client';

import { useState } from 'react';
import { getBulkAssignmentManager } from '@/packages/rbac';

function BulkAssignModal({ users }: { users: User[] }) {
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [selectedRole, setSelectedRole] = useState<string>('');
  const bulkManager = getBulkAssignmentManager();

  const handleBulkAssign = async () => {
    const result = await bulkManager.bulkAssignRole({
      prisma,
      userIds: Array.from(selectedUsers),
      roleId: selectedRole,
      grantedBy: currentUser.id,
    });

    toast.success(
      `Assigned to ${result.success} users. ${result.failed} failed.`
    );

    if (result.errors.length > 0) {
      console.error('Errors:', result.errors);
    }
  };

  return (
    <div>
      {/* User selection checkboxes */}
      {/* Role dropdown */}
      <button onClick={handleBulkAssign}>
        Assign to {selectedUsers.size} users
      </button>
    </div>
  );
}
```

---

## 🔧 Configuration

### Environment Variables
```env
# Enable features
RBAC_ENABLE_DEPENDENCIES=true
RBAC_ENABLE_TEMPLATES=true
RBAC_ENABLE_BULK=true

# Cache settings
RBAC_CACHE_TTL=3600
```

### TypeScript Configuration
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

## 📖 API Reference

### Permission Dependency Manager
- `initialize(permissions, dependencies)` - Initialize with data
- `getDependencies(permissionId)` - Get required dependencies
- `getDependents(permissionId)` - Get permissions that depend on this
- `autoSelectDependencies(selected, newId)` - Auto-select with dependencies
- `autoDeselectDependents(selected, removedId)` - Auto-deselect with dependents
- `validatePermissions(selected)` - Check if all dependencies are met
- `getDependencyMessage(permissionId)` - Get UI message
- `getDependentMessage(permissionId)` - Get UI warning

### Role Template Manager
- `getAllTemplates()` - Get all templates
- `getTemplatesByCategory(category)` - Filter by category
- `getTemplate(id)` - Get specific template
- `addTemplate(template)` - Add custom template
- `createRoleFromTemplate(templateId, options)` - Create role

### Role Cloning Manager
- `cloneRole(options)` - Clone a role
- `cloneMultipleRoles(options)` - Clone multiple roles
- `getRolePermissionsDiff(roleId1, roleId2)` - Compare roles
- `mergeRoles(options)` - Merge multiple roles

### Bulk Assignment Manager
- `bulkAssignRole(options)` - Assign to multiple users
- `bulkRevokeRole(options)` - Revoke from multiple users
- `bulkReplaceRole(options)` - Replace role for multiple users
- `assignMultipleRoles(options)` - Assign multiple roles to user
- `getUsersByRole(roleId)` - Get users with role
- `getBulkAssignmentStats(options)` - Get statistics

---

## 🎨 React Components (Optional)

Create your own components or use these patterns:

### Permission Checkbox with Dependencies
```tsx
function PermissionCheckbox({ permission }: { permission: Permission }) {
  const depManager = getPermissionDependencyManager();
  const message = depManager.getDependencyMessage(permission.id);

  return (
    <label className="flex items-center gap-2">
      <input
        type="checkbox"
        onChange={(e) => handleToggle(permission.id, e.target.checked)}
      />
      <span>{permission.name}</span>
      {message && (
        <Tooltip content={message}>
          <InfoIcon className="w-4 h-4 text-muted" />
        </Tooltip>
      )}
    </label>
  );
}
```

---

## 🧪 Testing

```typescript
import { RBAC } from '@/packages/rbac';

describe('RBAC Module', () => {
  it('should auto-select dependencies', () => {
    const rbac = RBAC.quickSetup();
    const selected = new Set(['perm-1']);
    const result = rbac.dependencies.autoSelectDependencies(
      selected,
      'perm-2' // depends on perm-1
    );
    expect(result.has('perm-1')).toBe(true);
    expect(result.has('perm-2')).toBe(true);
  });
});
```

---

## 📦 Package Structure

```
packages/rbac/
├── index.ts                 # Main export
├── package.json             # Package config
├── README.md                # This file
├── types/
│   └── index.ts             # TypeScript types
└── core/
    ├── PermissionDependencyManager.ts
    ├── RoleTemplateManager.ts
    ├── RoleCloningManager.ts
    └── BulkAssignmentManager.ts
```

---

## 🚀 Performance

- **Dependency Checking:** O(n) where n = number of dependencies
- **Role Cloning:** O(m) where m = number of permissions
- **Bulk Assignment:** O(k) where k = number of users
- **Memory:** Minimal (only in-memory maps for dependencies)

---

## 🔒 Security

- ✅ Server-side validation
- ✅ Multi-tenant isolation
- ✅ Permission validation
- ✅ Audit logging (if enabled)
- ✅ Transaction safety

---

## 🤝 Contributing

```bash
# Clone
git clone your-repo

# Install
npm install

# Test
npm test

# Build
npm run build
```

---

## 📄 License

MIT License - Feel free to use in your projects!

---

## 💡 Tips

1. **Initialize Once:** Call `initialize()` once at app startup
2. **Use Singleton:** Use `getInstance()` to get the same instance
3. **Cache Results:** Dependencies are cached internally
4. **Validate Input:** Always validate user input before bulk operations
5. **Handle Errors:** Bulk operations return detailed error info

---

## 🎉 That's It!

You now have a fully modular, flexible RBAC system!

**Questions?** Check the examples or open an issue.

**Happy coding!** 🚀

