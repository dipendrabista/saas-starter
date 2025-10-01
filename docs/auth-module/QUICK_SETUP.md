# 🚀 Quick Setup Guide - Authentication Module

Get your authentication and authorization system up and running in 5 minutes!

## 📋 Prerequisites

- Node.js 18+
- Next.js 14+ project
- Database (SQLite, PostgreSQL, or MySQL)

## ⚡ Quick Start

### 1. Copy Module Files

Copy these files to your project:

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
├── AuthProvider.tsx
└── index.ts

hooks/
└── useAuth.ts

middleware.ts
```

### 2. Install Dependencies

```bash
npm install bcryptjs jsonwebtoken next-auth
npm install -D @types/bcryptjs @types/jsonwebtoken
```

### 3. Update Database Schema

Add to your `prisma/schema.prisma`:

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

  // Add these fields
  projectId      String?
  organizationId String?
  project        Project?  @relation(fields: [projectId], references: [id])
  organization   Organization? @relation(fields: [organizationId], references: [id])
  userRoles      UserRole[]
  userPermissions UserPermission[]

  @@map("users")
}

// Add these models
model Project {
  id          String   @id @default(cuid())
  name        String
  description String?
  slug        String   @unique
  settings    Json     @default("{}")
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  users       User[]
  organizations Organization[]
  roles       Role[]
  permissions Permission[]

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

  user         User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  permission   Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@unique([userId, permissionId])
  @@map("user_permissions")
}
```

### 4. Environment Variables

Add to `.env.local`:

```env
# Authentication
AUTH_SECRET=your-super-secret-jwt-key-here
AUTH_ACCESS_TOKEN_EXPIRY=15m
AUTH_REFRESH_TOKEN_EXPIRY=7d

# Database
DATABASE_URL="your-database-connection-string"
```

### 5. Update App Layout

```typescript
// app/layout.tsx
import { AuthProvider } from '@/components/auth';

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

### 6. Run Database Migration

```bash
npx prisma generate
npx prisma db push
```

### 7. Create Auth Pages

Copy the auth pages:

- `app/auth/login/page.tsx`
- `app/auth/signup/page.tsx`

### 8. Test the System

1. Start your development server:

   ```bash
   npm run dev
   ```

2. Visit `/auth/signup` to create an account
3. Visit `/auth/login` to sign in
4. Visit `/admin` to access the admin dashboard

## 🎯 Basic Usage

### Login User

```typescript
import { useAuth } from '@/hooks/useAuth';

function LoginForm() {
  const { login, loading, error } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login({
      email: 'user@example.com',
      password: 'password123'
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Your form fields */}
    </form>
  );
}
```

### Check Permissions

```typescript
import { useAuth } from '@/hooks/useAuth';

function ProtectedComponent() {
  const { user, checkPermission, isAdmin } = useAuth();

  if (!checkPermission('user', 'read')) {
    return <div>Access denied</div>;
  }

  return <div>Protected content</div>;
}
```

### Protect Routes

```typescript
import { withAuth } from '@/components/auth';

function AdminPage() {
  return <div>Admin content</div>;
}

export default withAuth(AdminPage, {
  requiredRoles: ['admin']
});
```

## 🔧 Configuration

### Customize Auth Config

```typescript
// lib/auth/config.ts
export const AUTH_CONFIG = {
  JWT_SECRET: process.env.AUTH_SECRET!,
  ACCESS_TOKEN_EXPIRY: '15m',
  REFRESH_TOKEN_EXPIRY: '7d',
  PASSWORD_MIN_LENGTH: 8,
  // ... other config
};
```

### Add Custom Permissions

```typescript
// lib/auth/config.ts
export const DEFAULT_PERMISSIONS = [
  { resource: 'user', action: 'create' },
  { resource: 'user', action: 'read' },
  { resource: 'user', action: 'update' },
  { resource: 'user', action: 'delete' },
  // Add your custom permissions
  { resource: 'blog', action: 'create' },
  { resource: 'blog', action: 'publish' },
];
```

## 🚨 Troubleshooting

### Common Issues

1. **"Module not found" errors**
   - Make sure you copied all files correctly
   - Check import paths in your project

2. **Database errors**
   - Run `npx prisma generate` and `npx prisma db push`
   - Check your `DATABASE_URL` in `.env.local`

3. **JWT errors**
   - Make sure `AUTH_SECRET` is set in `.env.local`
   - Use a strong, random secret key

4. **Permission denied**
   - Check if user has required roles/permissions
   - Verify middleware configuration

### Getting Help

- Check the [full documentation](./README.md)
- Review the [examples](./EXAMPLES.md)
- Create an issue in the repository

## 🎉 You're Done!

Your authentication and authorization system is now ready! You can:

- ✅ Create user accounts
- ✅ Manage roles and permissions
- ✅ Protect routes and components
- ✅ Build multi-tenant applications
- ✅ Scale to enterprise needs

Next steps:

- Customize the UI components
- Add your business logic
- Deploy to production
- Add more features as needed

Happy coding! 🚀
