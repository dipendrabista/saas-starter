# 🔐 Authentication & Authorization Module

A comprehensive, reusable authentication and authorization system for Next.js applications with dynamic user management, role-based access control, and project-specific configurations.

## 📋 Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [API Reference](#api-reference)
- [Components](#components)
- [Database Schema](#database-schema)
- [Configuration](#configuration)
- [Examples](#examples)
- [Troubleshooting](#troubleshooting)

## ✨ Features

### 🔑 Authentication

- **JWT-based authentication** with access and refresh tokens
- **Email/password authentication** with secure password hashing
- **Google OAuth integration** (easily extensible for other providers)
- **Password reset functionality** with secure token generation
- **Session management** with automatic token refresh

### 🛡️ Authorization

- **Role-based access control (RBAC)** with dynamic role assignment
- **Permission-based access control** with fine-grained permissions
- **Resource-based permissions** (user, role, permission, project, etc.)
- **Action-based permissions** (create, read, update, delete, manage)
- **Conditional permissions** with custom logic support
- **Multi-tenant support** with project and organization isolation

### 👥 User Management

- **Dynamic user management** with project-specific configurations
- **Bulk user operations** (activate, deactivate, delete)
- **User role assignment** with expiration dates
- **Direct permission assignment** for specific users
- **User activity tracking** and audit logs

### 🏢 Project Management

- **Project templates** for quick setup
- **Project-specific configurations** (roles, permissions, settings)
- **Organization management** within projects
- **Template import/export** functionality
- **Multi-project support** for enterprise applications

## 🚀 Installation

### 1. Copy the Module Files

Copy the following files to your new project:

```
lib/auth/
├── types.ts
├── config.ts
├── service.ts
├── authorization.ts
└── index.ts

components/auth/
├── UserManagement.tsx
├── RoleManagement.tsx
├── PermissionManagement.tsx
├── ProjectConfiguration.tsx
└── index.ts

hooks/
└── useAuth.ts
```

### 2. Install Dependencies

```bash
npm install bcryptjs jsonwebtoken next-auth
npm install -D @types/bcryptjs @types/jsonwebtoken
```

### 3. Database Setup

Add the following models to your Prisma schema:

```prisma
model User {
  id             String    @id @default(cuid())
  email          String    @unique
  name           String?
  password       String?
  image          String?
  emailVerified  DateTime?
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  // Project and organization relationships
  projectId      String?
  organizationId String?
  project        Project?  @relation(fields: [projectId], references: [id])
  organization   Organization? @relation(fields: [organizationId], references: [id])

  // Role and permission relationships
  userRoles      UserRole[]
  userPermissions UserPermission[]

  @@map("users")
}

model Project {
  id          String   @id @default(cuid())
  name        String
  description String?
  slug        String   @unique
  settings    Json     @default("{}")
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relationships
  users       User[]
  organizations Organization[]
  roles       Role[]
  permissions Permission[]
  projectTemplates ProjectTemplate[]

  @@map("projects")
}

model Organization {
  id          String   @id @default(cuid())
  name        String
  description String?
  slug        String
  settings    Json     @default("{}")
  isActive    Boolean  @default(true)
  projectId   String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relationships
  project     Project  @relation(fields: [projectId], references: [id])
  users       User[]
  roles       Role[]

  @@unique([slug, projectId])
  @@map("organizations")
}

model Role {
  id             String   @id @default(cuid())
  name           String
  description    String?
  slug           String
  isSystem       Boolean  @default(false)
  isActive       Boolean  @default(true)
  projectId      String?
  organizationId String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  // Relationships
  project        Project? @relation(fields: [projectId], references: [id])
  organization   Organization? @relation(fields: [organizationId], references: [id])
  userRoles      UserRole[]
  rolePermissions RolePermission[]

  @@unique([slug, projectId, organizationId])
  @@map("roles")
}

model Permission {
  id          String   @id @default(cuid())
  name        String
  description String?
  resource    String
  action      String
  conditions  Json     @default("{}")
  isSystem    Boolean  @default(false)
  isActive    Boolean  @default(true)
  projectId   String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relationships
  project     Project? @relation(fields: [projectId], references: [id])
  rolePermissions RolePermission[]
  userPermissions UserPermission[]

  @@unique([name, projectId])
  @@map("permissions")
}

model UserRole {
  id         String    @id @default(cuid())
  userId     String
  roleId     String
  assignedAt DateTime  @default(now())
  assignedBy String?
  expiresAt  DateTime?
  isActive   Boolean   @default(true)

  // Relationships
  user       User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  role       Role      @relation(fields: [roleId], references: [id], onDelete: Cascade)

  @@unique([userId, roleId])
  @@map("user_roles")
}

model RolePermission {
  id           String    @id @default(cuid())
  roleId       String
  permissionId String
  grantedAt    DateTime  @default(now())
  grantedBy    String?
  expiresAt    DateTime?
  isActive     Boolean   @default(true)

  // Relationships
  role         Role      @relation(fields: [roleId], references: [id], onDelete: Cascade)
  permission   Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@unique([roleId, permissionId])
  @@map("role_permissions")
}

model UserPermission {
  id           String    @id @default(cuid())
  userId       String
  permissionId String
  grantedAt    DateTime  @default(now())
  grantedBy    String?
  expiresAt    DateTime?
  isActive     Boolean   @default(true)

  // Relationships
  user         User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  permission   Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@unique([userId, permissionId])
  @@map("user_permissions")
}

model ProjectTemplate {
  id          String   @id @default(cuid())
  name        String
  description String?
  category    String
  settings    Json     @default("{}")
  roles       Json     @default("{}")
  permissions Json     @default("{}")
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relationships
  project     Project? @relation(fields: [projectId], references: [id])
  projectId   String?

  @@map("project_templates")
}
```

### 4. Environment Variables

Add the following environment variables to your `.env.local`:

```env
# Authentication
AUTH_SECRET=your-super-secret-jwt-key-here
AUTH_ACCESS_TOKEN_EXPIRY=15m
AUTH_REFRESH_TOKEN_EXPIRY=7d

# Database
DATABASE_URL="your-database-connection-string"

# OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret
```

## 🏃‍♂️ Quick Start

### 1. Basic Setup

```typescript
// app/layout.tsx
import { AuthProvider } from '@/components/auth/AuthProvider';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
```

### 2. Use Authentication

```typescript
// components/LoginForm.tsx
import { useAuth } from '@/hooks/useAuth';

export function LoginForm() {
  const { login, loading, error } = useAuth();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    await login({
      email: formData.get('email') as string,
      password: formData.get('password') as string,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" type="email" required />
      <input name="password" type="password" required />
      <button type="submit" disabled={loading}>
        {loading ? 'Signing in...' : 'Sign In'}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}
```

### 3. Use Authorization

```typescript
// components/ProtectedComponent.tsx
import { useAuth } from '@/hooks/useAuth';

export function ProtectedComponent() {
  const { user, checkPermission, isAdmin } = useAuth();

  if (!user) {
    return <div>Please sign in</div>;
  }

  if (!checkPermission('user', 'read')) {
    return <div>Access denied</div>;
  }

  return (
    <div>
      <h1>Welcome, {user.name}!</h1>
      {isAdmin() && <div>Admin panel</div>}
    </div>
  );
}
```

## 🏗️ Architecture

### Core Components

```
lib/auth/
├── types.ts          # TypeScript interfaces and types
├── config.ts         # Configuration constants
├── service.ts        # Authentication services
├── authorization.ts  # Authorization services
└── index.ts         # Module exports

components/auth/
├── UserManagement.tsx      # User management interface
├── RoleManagement.tsx      # Role management interface
├── PermissionManagement.tsx # Permission management interface
├── ProjectConfiguration.tsx # Project setup interface
└── index.ts               # Component exports

hooks/
└── useAuth.ts        # React hook for auth operations
```

### Data Flow

```
User Action → useAuth Hook → Auth Service → Database
     ↓
Authorization Check → Permission Service → Access Control
     ↓
UI Update → Component Re-render
```

## 📚 API Reference

### Auth Service

```typescript
import { authService } from '@/lib/auth';

// Login user
const result = await authService.loginUser({
  email: 'user@example.com',
  password: 'password123',
});

// Register user
const user = await authService.registerUser({
  email: 'user@example.com',
  password: 'password123',
  name: 'John Doe',
});

// Generate JWT token
const token = authService.generateToken({
  userId: 'user-id',
  email: 'user@example.com',
});

// Verify JWT token
const payload = authService.verifyToken(token);
```

### Authorization Service

```typescript
import { authorizationService } from '@/lib/auth';

// Check user permission
const hasAccess = await authorizationService.checkPermission(
  'user-id',
  'user',
  'read',
  { projectId: 'project-id' }
);

// Get user roles
const roles = await authorizationService.getUserRoles('user-id');

// Get user permissions
const permissions = await authorizationService.getUserPermissions('user-id');

// Create role
const role = await authorizationService.createRole({
  name: 'Editor',
  description: 'Can edit content',
  projectId: 'project-id',
  permissions: ['content:read', 'content:write'],
});
```

### useAuth Hook

```typescript
import { useAuth } from '@/hooks/useAuth';

function MyComponent() {
  const {
    user, // Current user object
    loading, // Loading state
    error, // Error message
    login, // Login function
    signup, // Signup function
    logout, // Logout function
    checkPermission, // Check permission function
    userHasRole, // Check role function
    userHasPermission, // Check permission function
    isAuthenticated, // Authentication status
    isAdmin, // Admin check function
  } = useAuth();

  // Use the functions and state...
}
```

## 🧩 Components

### UserManagement

```typescript
import { UserManagement } from '@/components/auth';

<UserManagement
  projectId="project-id"
  organizationId="org-id"
  onUserUpdated={(user) => console.log('User updated:', user)}
/>
```

### RoleManagement

```typescript
import { RoleManagement } from '@/components/auth';

<RoleManagement
  projectId="project-id"
  organizationId="org-id"
  onRoleUpdated={(role) => console.log('Role updated:', role)}
/>
```

### PermissionManagement

```typescript
import { PermissionManagement } from '@/components/auth';

<PermissionManagement
  projectId="project-id"
  onPermissionUpdated={(permission) => console.log('Permission updated:', permission)}
/>
```

### ProjectConfiguration

```typescript
import { ProjectConfiguration } from '@/components/auth';

<ProjectConfiguration
  onProjectCreated={(projectId) => console.log('Project created:', projectId)}
/>
```

## 🗄️ Database Schema

### Key Relationships

- **User** belongs to **Project** and **Organization**
- **User** has many **Roles** through **UserRole**
- **User** has many **Permissions** through **UserPermission**
- **Role** has many **Permissions** through **RolePermission**
- **Project** has many **Roles** and **Permissions**
- **Organization** has many **Roles**

### Multi-tenancy

The system supports multi-tenancy through:

- **Project-level isolation** for roles and permissions
- **Organization-level isolation** within projects
- **User assignment** to specific projects and organizations

## ⚙️ Configuration

### Auth Config

```typescript
// lib/auth/config.ts
export const AUTH_CONFIG = {
  JWT_SECRET: process.env.AUTH_SECRET!,
  ACCESS_TOKEN_EXPIRY: process.env.AUTH_ACCESS_TOKEN_EXPIRY || '15m',
  REFRESH_TOKEN_EXPIRY: process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d',
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_REQUIREMENTS: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
  },
};
```

### Default Roles

```typescript
export const DEFAULT_ROLES = {
  TENANT_ADMIN: {
    name: 'Administrator',
    description: 'Full system access',
    permissions: ['*'], // All permissions
  },
  USER: {
    name: 'User',
    description: 'Basic user access',
    permissions: ['user:read:own', 'user:update:own'],
  },
};
```

### Default Permissions

```typescript
export const DEFAULT_PERMISSIONS = [
  { resource: 'user', action: 'create' },
  { resource: 'user', action: 'read' },
  { resource: 'user', action: 'update' },
  { resource: 'user', action: 'delete' },
  { resource: 'role', action: 'create' },
  { resource: 'role', action: 'read' },
  { resource: 'role', action: 'update' },
  { resource: 'role', action: 'delete' },
  { resource: 'permission', action: 'create' },
  { resource: 'permission', action: 'read' },
  { resource: 'permission', action: 'update' },
  { resource: 'permission', action: 'delete' },
];
```

## 💡 Examples

### 1. Custom Permission Check

```typescript
// Check if user can edit specific user
const canEditUser = await authorizationService.checkPermission(
  currentUserId,
  'user',
  'update',
  {
    projectId: 'project-id',
    conditions: { targetUserId: targetUserId },
  }
);
```

### 2. Role-based Access

```typescript
// Check if user has admin role
const isAdmin = await authorizationService.userHasRole(userId, 'admin', {
  projectId: 'project-id',
});
```

### 3. Project-specific Permissions

```typescript
// Get all permissions for a project
const projectPermissions =
  await authorizationService.getProjectPermissions('project-id');

// Create project-specific role
const editorRole = await authorizationService.createRole({
  name: 'Content Editor',
  description: 'Can edit content in this project',
  projectId: 'project-id',
  permissions: ['content:read', 'content:write', 'media:upload'],
});
```

### 4. Conditional Permissions

```typescript
// Permission with conditions
const conditionalPermission = {
  name: 'user:update:own',
  resource: 'user',
  action: 'update',
  conditions: {
    userId: '{{currentUserId}}', // Can only update own profile
    projectId: '{{projectId}}', // Within specific project
  },
};
```

## 🔧 Troubleshooting

### Common Issues

1. **JWT Token Expired**

   ```typescript
   // Check token expiry in config
   AUTH_ACCESS_TOKEN_EXPIRY: '15m'; // Too short?
   ```

2. **Permission Denied**

   ```typescript
   // Check if user has required role/permission
   const hasAccess = await authorizationService.checkPermission(
     userId,
     'resource',
     'action',
     { projectId: 'project-id' }
   );
   ```

3. **Database Connection Issues**

   ```typescript
   // Ensure DATABASE_URL is set correctly
   DATABASE_URL = 'postgresql://user:password@localhost:5432/database';
   ```

4. **OAuth Configuration**
   ```typescript
   // Check OAuth provider settings
   GOOGLE_CLIENT_ID=your-client-id
   GOOGLE_CLIENT_SECRET=your-client-secret
   NEXTAUTH_URL=http://localhost:3000
   ```

### Debug Mode

Enable debug mode for detailed logging:

```typescript
// lib/auth/config.ts
export const AUTH_CONFIG = {
  // ... other config
  DEBUG: process.env.NODE_ENV === 'development',
};
```

### Performance Optimization

1. **Cache User Permissions**

   ```typescript
   // Cache permissions in Redis or memory
   const cachedPermissions = await redis.get(`user:${userId}:permissions`);
   ```

2. **Batch Permission Checks**
   ```typescript
   // Check multiple permissions at once
   const permissions = await authorizationService.checkMultiplePermissions(
     userId,
     [
       { resource: 'user', action: 'read' },
       { resource: 'role', action: 'create' },
     ]
   );
   ```

## 📝 License

This authentication module is part of the Next.js SaaS Starter and is available under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📞 Support

For support and questions:

- Create an issue in the repository
- Check the documentation
- Review the examples

---

**Note**: This module is designed to be reusable across different projects. Simply copy the files to your new project and follow the installation steps.
