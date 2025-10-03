# Email Verification Module

A comprehensive, reusable email verification system for Next.js applications with React components, API handlers, and email services.

## Features

- ✅ **Secure Token Generation**: Cryptographically secure, time-limited tokens
- ✅ **Email Service Integration**: SMTP support with customizable templates
- ✅ **React Components**: Ready-to-use UI components for verification flows
- ✅ **API Handlers**: Reusable API route handlers for Next.js
- ✅ **Rate Limiting**: Built-in protection against abuse
- ✅ **TypeScript Support**: Full type safety and IntelliSense
- ✅ **Customizable**: Flexible configuration and theming
- ✅ **Error Handling**: Comprehensive error states and recovery
- ✅ **Auto-verification**: Automatic status checking and updates

## Installation

```bash
# Copy the email-verification module to your project
cp -r lib/email-verification /path/to/your/project/lib/
```

## Quick Start

### 1. Environment Setup

Add these environment variables to your `.env.local`:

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

### 2. Database Setup

Add verification fields to your user model:

```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  isVerified    Boolean   @default(false)
  verifiedAt    DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Email verification
  verificationToken     String?
  verificationExpires   DateTime?
  verificationAttempts  Int       @default(0)
  lastVerificationSent  DateTime?
}
```

### 3. API Routes

Create API routes for email verification:

```typescript
// app/api/auth/verify-email/route.ts
import { createEmailVerificationAPIHandler } from '@/lib/email-verification';

const handler = createEmailVerificationAPIHandler({
  // Your configuration
});

export { handler as GET, handler as POST };
```

### 4. React Components

Use the verification components in your app:

```tsx
import {
  EmailVerificationProvider,
  EmailVerificationForm,
  EmailVerificationAlert,
} from '@/lib/email-verification';

function App() {
  return (
    <EmailVerificationProvider>
      <EmailVerificationForm
        onSuccess={(response) => console.log('Verified!', response)}
        onError={(error) => console.error('Error:', error)}
      />
    </EmailVerificationProvider>
  );
}
```

## API Reference

### Core Types

```typescript
interface EmailVerificationResponse {
  success: boolean;
  message: string;
  data?: {
    email: string;
    userId?: string;
    token?: string;
    expiresAt?: Date;
  };
  error?: string;
}

interface EmailVerificationConfig {
  tokenExpiry: number; // in hours
  maxAttempts: number;
  rateLimitWindow: number; // in minutes
  rateLimitMax: number;
  emailTemplate: string;
  emailSubject: string;
}
```

### API Handlers

#### `createEmailVerificationAPIHandler(config)`

Creates a reusable API route handler for email verification.

```typescript
const handler = createEmailVerificationAPIHandler({
  tokenExpiry: 24, // 24 hours
  maxAttempts: 3,
  rateLimitWindow: 15, // 15 minutes
  rateLimitMax: 3,
  emailTemplate: 'verification-email',
  emailSubject: 'Verify Your Email Address',
  onUserNotFound: (email) => {
    // Handle user not found
  },
  onTokenGenerated: (token, user) => {
    // Handle token generation
  },
  onEmailSent: (email, user) => {
    // Handle email sent
  },
  onVerificationSuccess: (user) => {
    // Handle verification success
  },
  onVerificationError: (error, user) => {
    // Handle verification error
  },
});
```

### React Hooks

#### `useEmailVerification(options)`

Main hook for email verification functionality.

```typescript
const {
  sendVerification,
  checkStatus,
  verifyToken,
  isLoading,
  error,
  isVerified,
  isPending,
} = useEmailVerification({
  onSuccess: (response) => {
    console.log('Success:', response);
  },
  onError: (error) => {
    console.error('Error:', error);
  },
});
```

#### `useEmailVerificationSimple(email)`

Simplified hook for basic verification status.

```typescript
const { checkStatus, isLoading, isVerified, isPending, error } =
  useEmailVerificationSimple('user@example.com');
```

### React Components

#### `EmailVerificationButton`

Button component for sending verification emails.

```tsx
<EmailVerificationButton
  email="user@example.com"
  onSuccess={(response) => console.log('Sent!', response)}
  onError={(error) => console.error('Error:', error)}
  loading={isLoading}
  disabled={!email}
  variant="primary"
  size="md"
>
  Send Verification Email
</EmailVerificationButton>
```

#### `EmailVerificationStatus`

Status display component.

```tsx
<EmailVerificationStatus
  email="user@example.com"
  showResendButton={true}
  showDetails={true}
  className="my-4"
/>
```

#### `EmailVerificationForm`

Complete verification form.

```tsx
<EmailVerificationForm
  onSuccess={(response) => console.log('Verified!', response)}
  onError={(error) => console.error('Error:', error)}
  showEmailInput={true}
  defaultEmail="user@example.com"
  className="max-w-md mx-auto"
/>
```

#### `EmailVerificationAlert`

Alert component for verification messages.

```tsx
<EmailVerificationAlert
  email="user@example.com"
  variant="warning"
  showResendButton={true}
  onResend={() => console.log('Resending...')}
  className="mb-4"
/>
```

#### `EmailVerificationProvider`

Context provider for global verification state.

```tsx
<EmailVerificationProvider
  defaultEmail="user@example.com"
  autoCheckStatus={true}
  checkInterval={30000}
  onStatusChange={(status) => console.log('Status:', status)}
>
  <YourApp />
</EmailVerificationProvider>
```

## Advanced Usage

### Custom Email Templates

```typescript
const customTemplate = `
  <h1>Welcome to {{appName}}!</h1>
  <p>Please verify your email address by clicking the link below:</p>
  <a href="{{verificationLink}}">Verify Email</a>
  <p>This link will expire in {{expiryHours}} hours.</p>
`;

const handler = createEmailVerificationAPIHandler({
  emailTemplate: customTemplate,
  emailSubject: 'Welcome! Please verify your email',
});
```

### Rate Limiting

```typescript
const handler = createEmailVerificationAPIHandler({
  rateLimitWindow: 15, // 15 minutes
  rateLimitMax: 3, // Max 3 attempts per window
  onRateLimitExceeded: (email, attempts) => {
    console.log(`Rate limit exceeded for ${email}: ${attempts} attempts`);
  },
});
```

### Custom User Service

```typescript
const handler = createEmailVerificationAPIHandler({
  userService: {
    findByEmail: async (email) => {
      // Your custom user lookup
      return await prisma.user.findUnique({ where: { email } });
    },
    updateVerification: async (userId, data) => {
      // Your custom update logic
      return await prisma.user.update({
        where: { id: userId },
        data,
      });
    },
  },
});
```

### Error Handling

```typescript
const handler = createEmailVerificationAPIHandler({
  onVerificationError: (error, user) => {
    if (error === 'TOKEN_EXPIRED') {
      // Handle expired token
      console.log('Token expired for user:', user.email);
    } else if (error === 'TOKEN_INVALID') {
      // Handle invalid token
      console.log('Invalid token for user:', user.email);
    }
  },
});
```

## Security Considerations

### Token Security

- Tokens are cryptographically secure (32 bytes)
- Tokens expire after 24 hours by default
- Tokens are one-time use (deleted after verification)
- Rate limiting prevents abuse

### Rate Limiting

- Default: 3 attempts per 15 minutes per email
- Configurable rate limit windows
- Automatic cleanup of expired rate limit data

### Email Security

- SMTP authentication required
- Configurable email templates
- No sensitive data in email content
- Secure token generation

## Troubleshooting

### Common Issues

1. **SMTP Connection Failed**
   - Check SMTP credentials
   - Verify SMTP host and port
   - Ensure app password is used (not regular password)

2. **Token Generation Failed**
   - Check database connection
   - Verify user exists
   - Check rate limiting

3. **Email Not Sent**
   - Check SMTP configuration
   - Verify email template
   - Check spam folder

4. **Verification Failed**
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

## Examples

### Basic Verification Flow

```tsx
import { useEmailVerification } from '@/lib/email-verification';

function VerificationPage() {
  const { sendVerification, isLoading, error, isVerified } =
    useEmailVerification({
      onSuccess: (response) => {
        console.log('Verification sent!', response);
      },
    });

  const handleSendVerification = async () => {
    await sendVerification('user@example.com');
  };

  return (
    <div>
      {isVerified ? (
        <p>Email verified successfully!</p>
      ) : (
        <button onClick={handleSendVerification} disabled={isLoading}>
          {isLoading ? 'Sending...' : 'Send Verification Email'}
        </button>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
```

### Complete Verification Form

```tsx
import {
  EmailVerificationProvider,
  EmailVerificationForm,
  EmailVerificationAlert,
} from '@/lib/email-verification';

function App() {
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
      </div>
    </EmailVerificationProvider>
  );
}
```

### Custom Styling

```tsx
<EmailVerificationButton
  email="user@example.com"
  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
  loadingClassName="opacity-50 cursor-not-allowed"
  disabledClassName="opacity-50 cursor-not-allowed"
>
  Send Verification Email
</EmailVerificationButton>
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For support and questions:

1. Check the troubleshooting section
2. Review the examples
3. Open an issue on GitHub
4. Contact the development team

---

**Note**: This module is designed to be secure, reusable, and easy to integrate. Always test thoroughly in your development environment before deploying to production.
