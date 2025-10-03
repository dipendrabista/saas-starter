# Email Verification Migration Guide

This guide helps you migrate from a basic email verification system to the comprehensive, reusable email verification module.

## Table of Contents

1. [Overview](#overview)
2. [Migration Steps](#migration-steps)
3. [Database Schema Updates](#database-schema-updates)
4. [API Route Migration](#api-route-migration)
5. [Frontend Component Migration](#frontend-component-migration)
6. [Environment Variables](#environment-variables)
7. [Testing](#testing)
8. [Troubleshooting](#troubleshooting)

## Overview

The email verification module provides:

- ✅ Secure token generation and validation
- ✅ SMTP email service integration
- ✅ React components for UI
- ✅ API route handlers
- ✅ Rate limiting and security
- ✅ TypeScript support
- ✅ Comprehensive error handling

## Migration Steps

### Step 1: Install the Module

```bash
# Copy the email-verification module to your project
cp -r lib/email-verification /path/to/your/project/lib/

# Or install as a package (if published)
npm install @your-org/email-verification
```

### Step 2: Update Database Schema

Add verification fields to your user model:

```prisma
// prisma/schema.prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  isVerified    Boolean   @default(false)
  verifiedAt    DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Email verification fields
  verificationToken     String?
  verificationExpires   DateTime?
  verificationAttempts  Int       @default(0)
  lastVerificationSent  DateTime?

  @@map("users")
}
```

Run the migration:

```bash
npx prisma migrate dev --name add-email-verification
npx prisma generate
```

### Step 3: Update Environment Variables

Add these to your `.env.local`:

```env
# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_NAME=Your App Name
SMTP_FROM_EMAIL=noreply@yourapp.com

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Your App Name

# Optional: Custom Configuration
EMAIL_VERIFICATION_TOKEN_EXPIRY=24
EMAIL_VERIFICATION_MAX_ATTEMPTS=3
EMAIL_VERIFICATION_RATE_LIMIT_WINDOW=15
EMAIL_VERIFICATION_RATE_LIMIT_MAX=3
```

### Step 4: Create API Routes

Replace your existing verification API routes:

```typescript
// app/api/auth/verify-email/route.ts
import { createEmailVerificationAPIHandler } from '@/lib/email-verification';
import { prisma } from '@/lib/prisma';

const handler = createEmailVerificationAPIHandler({
  tokenExpiry: 24, // 24 hours
  maxAttempts: 3,
  rateLimitWindow: 15, // 15 minutes
  rateLimitMax: 3,
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',

  // User service integration
  userService: {
    findByEmail: async (email) => {
      return await prisma.user.findUnique({ where: { email } });
    },
    updateVerification: async (userId, data) => {
      return await prisma.user.update({
        where: { id: userId },
        data,
      });
    },
  },

  // Event handlers
  onUserNotFound: (email) => {
    console.log(`User not found: ${email}`);
  },
  onTokenGenerated: (token, user) => {
    console.log(`Token generated for user: ${user.email}`);
  },
  onEmailSent: (email, user) => {
    console.log(`Verification email sent to: ${email}`);
  },
  onVerificationSuccess: (user) => {
    console.log(`User verified: ${user.email}`);
  },
  onVerificationError: (error, user) => {
    console.error(`Verification error for ${user.email}:`, error);
  },
});

export { handler as GET, handler as POST };
```

### Step 5: Update Frontend Components

Replace your existing verification components:

```tsx
// Before: Basic verification form
function OldVerificationForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      // Handle response...
    } catch (error) {
      // Handle error...
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Sending...' : 'Send Verification'}
      </button>
    </form>
  );
}

// After: Using the module
import {
  EmailVerificationProvider,
  EmailVerificationForm,
} from '@/lib/email-verification';

function NewVerificationForm() {
  return (
    <EmailVerificationProvider>
      <EmailVerificationForm
        onSuccess={(response) => {
          console.log('Verification sent!', response);
        }}
        onError={(error) => {
          console.error('Error:', error);
        }}
      />
    </EmailVerificationProvider>
  );
}
```

### Step 6: Update User Registration

Update your user registration to use the verification system:

```typescript
// Before: Basic user creation
async function createUser(email: string, password: string) {
  const user = await prisma.user.create({
    data: {
      email,
      password: await hash(password),
      isVerified: false, // Add this
    },
  });
  return user;
}

// After: With verification
import { EmailService } from '@/lib/email-verification';

async function createUser(email: string, password: string) {
  const user = await prisma.user.create({
    data: {
      email,
      password: await hash(password),
      isVerified: false,
      verificationAttempts: 0,
    },
  });

  // Send verification email
  const emailService = new EmailService();
  await emailService.sendVerificationEmail(user.email, user.id);

  return user;
}
```

### Step 7: Update Login Logic

Update your login to check verification status:

```typescript
// Before: Basic login
async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await compare(password, user.password))) {
    throw new Error('Invalid credentials');
  }
  return user;
}

// After: With verification check
async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await compare(password, user.password))) {
    throw new Error('Invalid credentials');
  }

  if (!user.isVerified) {
    throw new Error('Please verify your email address before logging in');
  }

  return user;
}
```

## Database Schema Updates

### Required Fields

Add these fields to your User model:

```prisma
model User {
  // ... existing fields ...

  // Email verification
  isVerified            Boolean   @default(false)
  verifiedAt            DateTime?
  verificationToken     String?
  verificationExpires   DateTime?
  verificationAttempts  Int       @default(0)
  lastVerificationSent  DateTime?
}
```

### Migration Script

```sql
-- Add verification fields
ALTER TABLE users ADD COLUMN is_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN verified_at TIMESTAMP;
ALTER TABLE users ADD COLUMN verification_token VARCHAR(255);
ALTER TABLE users ADD COLUMN verification_expires TIMESTAMP;
ALTER TABLE users ADD COLUMN verification_attempts INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN last_verification_sent TIMESTAMP;

-- Create index for verification token
CREATE INDEX idx_users_verification_token ON users(verification_token);
```

## API Route Migration

### Before: Basic API Route

```typescript
// app/api/verify-email/route.ts
export async function POST(request: Request) {
  const { email } = await request.json();

  // Basic token generation
  const token = Math.random().toString(36).substring(2);

  // Basic email sending
  await sendEmail(email, `Verify your email: ${token}`);

  return Response.json({ success: true });
}
```

### After: Using the Module

```typescript
// app/api/auth/verify-email/route.ts
import { createEmailVerificationAPIHandler } from '@/lib/email-verification';

const handler = createEmailVerificationAPIHandler({
  // Configuration
  tokenExpiry: 24,
  maxAttempts: 3,
  rateLimitWindow: 15,
  rateLimitMax: 3,

  // User service
  userService: {
    findByEmail: async (email) => {
      return await prisma.user.findUnique({ where: { email } });
    },
    updateVerification: async (userId, data) => {
      return await prisma.user.update({
        where: { id: userId },
        data,
      });
    },
  },
});

export { handler as GET, handler as POST };
```

## Frontend Component Migration

### Before: Custom Components

```tsx
function VerificationForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error('Failed to send verification email');
      }

      alert('Verification email sent!');
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Sending...' : 'Send Verification'}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
```

### After: Using the Module

```tsx
import {
  EmailVerificationProvider,
  EmailVerificationForm,
  EmailVerificationStatus,
  EmailVerificationAlert,
} from '@/lib/email-verification';

function VerificationPage() {
  return (
    <EmailVerificationProvider>
      <div className="max-w-md mx-auto p-6">
        <h1>Email Verification</h1>

        <EmailVerificationForm
          onSuccess={(response) => {
            console.log('Verification sent!', response);
          }}
          onError={(error) => {
            console.error('Error:', error);
          }}
        />

        <EmailVerificationStatus
          email="user@example.com"
          showResendButton={true}
        />
      </div>
    </EmailVerificationProvider>
  );
}
```

## Environment Variables

### Required Variables

```env
# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_NAME=Your App Name
SMTP_FROM_EMAIL=noreply@yourapp.com

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Your App Name
```

### Optional Variables

```env
# Custom Configuration
EMAIL_VERIFICATION_TOKEN_EXPIRY=24
EMAIL_VERIFICATION_MAX_ATTEMPTS=3
EMAIL_VERIFICATION_RATE_LIMIT_WINDOW=15
EMAIL_VERIFICATION_RATE_LIMIT_MAX=3
```

## Testing

### Unit Tests

```typescript
// __tests__/email-verification.test.ts
import {
  generateVerificationToken,
  validateVerificationToken,
} from '@/lib/email-verification';

describe('Email Verification', () => {
  test('generates valid token', () => {
    const token = generateVerificationToken();
    expect(token).toBeDefined();
    expect(token.length).toBeGreaterThan(0);
  });

  test('validates token correctly', () => {
    const token = generateVerificationToken();
    const isValid = validateVerificationToken(token);
    expect(isValid).toBe(true);
  });
});
```

### Integration Tests

```typescript
// __tests__/api/verify-email.test.ts
import { createMocks } from 'node-mocks-http';
import handler from '@/app/api/auth/verify-email/route';

describe('/api/auth/verify-email', () => {
  test('sends verification email', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { email: 'test@example.com' },
    });

    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    const data = JSON.parse(res._getData());
    expect(data.success).toBe(true);
  });
});
```

## Troubleshooting

### Common Issues

1. **SMTP Connection Failed**

   ```
   Error: SMTP connection failed
   ```

   - Check SMTP credentials in `.env.local`
   - Verify SMTP host and port
   - Ensure app password is used (not regular password)

2. **Token Generation Failed**

   ```
   Error: Failed to generate verification token
   ```

   - Check database connection
   - Verify user exists
   - Check rate limiting

3. **Email Not Sent**

   ```
   Error: Failed to send verification email
   ```

   - Check SMTP configuration
   - Verify email template
   - Check spam folder

4. **Verification Failed**

   ```
   Error: Invalid or expired token
   ```

   - Check token expiry
   - Verify token format
   - Check user status

### Debug Mode

Enable debug logging:

```typescript
const handler = createEmailVerificationAPIHandler({
  debug: true,
  onDebug: (message, data) => {
    console.log(`[EmailVerification] ${message}`, data);
  },
});
```

### Migration Checklist

- [ ] Copy email-verification module to project
- [ ] Update database schema with verification fields
- [ ] Add environment variables
- [ ] Create API routes using the module
- [ ] Update frontend components
- [ ] Update user registration flow
- [ ] Update login logic
- [ ] Test verification flow
- [ ] Test error handling
- [ ] Test rate limiting
- [ ] Update documentation

### Rollback Plan

If you need to rollback:

1. Remove the email-verification module
2. Restore original API routes
3. Restore original frontend components
4. Remove verification fields from database (optional)
5. Update environment variables

### Support

For migration support:

1. Check the troubleshooting section
2. Review the examples
3. Open an issue on GitHub
4. Contact the development team

---

**Note**: This migration guide assumes you have a basic email verification system. If you're starting from scratch, follow the Quick Start guide in the main README.
